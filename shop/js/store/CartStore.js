import { Discount } from "../discounts/Discount.js";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { Money } from "../models/Money.js";
import { ValidationError } from "../errors.js";

export class CartStore extends EventTarget {
  #state = {
    catalog: {
      status: "idle",
      error: null,
      products: [],
    },

    cart: new Cart(),
  };

  #discounts = new Map();

  get snapshot() {
    const { catalog, cart } = this.#state;
    const saved = cart.toJSON();

    return {
      catalog: {
        status: catalog.status,
        error: catalog.error,
        products: [...catalog.products],
      },

      cart: {
        items: saved.items,
        promoCode: saved.promoCode,
      },
    };
  }

  get totals() {
    const items = this.#state.cart.getItems();

    const subtotal = items.reduce((sum, item) => {
      const price = Money.fromKopecks(item.priceKopecks);

      return sum.add(price.multiply(item.quantity));
    }, Money.fromKopecks(0));

    const discount = this.#discounts.get(this.#state.cart.promoCode);

    const payable = discount
      ? discount.apply(subtotal)
      : Money.fromKopecks(subtotal.kopecks);

    return {
      subtotal,
      discount: subtotal.subtract(payable),
      payable,
    };
  }

  #notify() {
    this.dispatchEvent(
      new CustomEvent("statechange", {
        detail: this.snapshot,
      }),
    );
  }

  #requireReady() {
    if (this.#state.catalog.status !== "ready") {
      throw new ValidationError("Каталог ещё не загружен", "catalog");
    }
  }

  #change(field, action) {
    this.#requireReady();

    let changed;

    try {
      changed = action();
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) {
        throw new ValidationError(error.message, field, { cause: error });
      }

      throw error;
    }

    if (changed) {
      this.#notify();
    }

    return changed;
  }

  setLoading() {
    if (this.#state.catalog.status === "loading") {
      return false;
    }

    this.#state.catalog.status = "loading";
    this.#state.catalog.error = null;

    this.#notify();

    return true;
  }

  setCatalogError(message) {
    if (typeof message !== "string" || message.trim() === "") {
      throw new ValidationError("Некорректное сообщение об ошибке", "catalog");
    }

    if (
      this.#state.catalog.status === "error" &&
      this.#state.catalog.error === message
    ) {
      return false;
    }

    this.#state.catalog.status = "error";
    this.#state.catalog.error = message;

    this.#notify();

    return true;
  }

  setCatalog(products, discounts = []) {
    if (
      !Array.isArray(products) ||
      !products.every((item) => item instanceof Product)
    ) {
      throw new ValidationError("Некорректный каталог", "catalog");
    }

    const catalogMap = new Map(
      products.map((product) => [product.id, product]),
    );

    if (catalogMap.size !== products.length) {
      throw new ValidationError("Повторяющиеся id товаров", "catalog");
    }

    if (
      !Array.isArray(discounts) ||
      !discounts.every(
        (item) =>
          item instanceof Discount && Object.isFrozen(item),
      )
    ) {
      throw new ValidationError("Некорректные скидки", "discounts");
    }

    const discountMap = new Map(
      discounts.map((discount) => [discount.code, discount]),
    );

    if (discountMap.size !== discounts.length) {
      throw new ValidationError("Повторяющиеся промокоды", "discounts");
    }

    const raw = this.#state.cart.toJSON();
    const problems = [];

    if (raw.promoCode !== null && !discountMap.has(raw.promoCode)) {
      problems.push("Промокод больше недоступен");

      raw.promoCode = null;
    }

    const restored = Cart.fromJSON(raw, catalogMap, discountMap.keys());

    this.#discounts = discountMap;

    this.#state = {
      catalog: {
        status: "ready",
        error: null,
        products: [...products],
      },

      cart: restored.cart,
    };

    this.#notify();

    return [...problems, ...restored.problems];
  }

  restore(raw) {
    this.#requireReady();

    const catalogMap = new Map(
      this.#state.catalog.products.map((product) => [product.id, product]),
    );

    const { cart, problems } = Cart.fromJSON(
      raw,
      catalogMap,
      this.#discounts.keys(),
    );

    this.#state.cart = cart;

    this.#notify();

    return problems;
  }

  getSavedCart() {
    return this.#state.cart.toJSON();
  }

  add(productId) {
    return this.#change("productId", () => {
      const product = this.#state.catalog.products.find(
        (item) => item.id === productId,
      );

      if (!product) {
        throw new ValidationError("Товар не найден", "productId");
      }

      this.#state.cart.add(product);

      return true;
    });
  }

  setQuantity(productId, quantity) {
    return this.#change("quantity", () =>
      this.#state.cart.setQuantity(productId, quantity),
    );
  }

  remove(productId) {
    return this.#change("productId", () => this.#state.cart.remove(productId));
  }

  clear() {
    return this.#change("cart", () => this.#state.cart.clear());
  }

  applyPromo(code) {
    return this.#change("promoCode", () => {
      if (code !== null && !this.#discounts.has(code)) {
        throw new ValidationError("Неизвестный промокод", "promoCode");
      }

      return this.#state.cart.setPromoCode(code);
    });
  }
}
