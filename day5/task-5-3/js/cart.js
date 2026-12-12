export class Cart {
  #items = [];
  #promoCode = null;

  add(product) {
    if (!product || typeof product !== "object") {
      throw new TypeError("Ожидается объект товара");
    }

    const { id, priceKopecks, stock } = product;

    if (typeof id !== "string" || id.trim() === "") {
      throw new TypeError("Некорректный id");
    }

    if (!Number.isSafeInteger(priceKopecks) || priceKopecks <= 0) {
      throw new RangeError("Некорректная цена");
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new RangeError("Некорректный остаток");
    }

    const existing = this.#items.find((item) => item.id === id);

    if (
      existing &&
      (existing.priceKopecks !== priceKopecks || existing.stock !== stock)
    ) {
      throw new RangeError("Данные товара изменились");
    }

    const quantity = existing ? existing.quantity + 1 : 1;

    if (quantity > 99 || quantity > stock) {
      throw new RangeError("Превышено допустимое количество");
    }

    if (existing) {
      existing.quantity = quantity;
    } else {
      this.#items.push({
        id,
        priceKopecks,
        stock,
        quantity,
      });
    }
  }

  getItems() {
    return this.#items.map((item) => ({ ...item }));
  }

  setPromoCode(code) {
    if (code !== null && code !== "SALE15") {
      throw new RangeError("Неизвестный промокод");
    }

    this.#promoCode = code;
  }

  get promoCode() {
    return this.#promoCode;
  }

  toJSON() {
    return {
      version: 1,

      items: this.#items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),

      promoCode: this.#promoCode,
    };
  }

  static fromJSON(raw, catalog) {
    const cart = new Cart();
    const problems = [];

    function invalid(message) {
      return {
        cart: new Cart(),
        problems: [message],
      };
    }

    // Проверка общей структуры

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return invalid("Некорректные данные корзины");
    }

    // Проверка версии

    if (raw.version !== 1) {
      return invalid("Неподдерживаемая версия корзины");
    }

    // Проверка массива и промокода

    if (
      !Array.isArray(raw.items) ||
      (raw.promoCode !== null && raw.promoCode !== "SALE15")
    ) {
      return invalid("Некорректная структура корзины");
    }

    // Проверка всех позиций до восстановления

    const ids = new Set();

    for (const item of raw.items) {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item) ||
        typeof item.productId !== "string" ||
        item.productId.trim() === "" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        ids.has(item.productId)
      ) {
        return invalid("Некорректная структура позиции");
      }

      ids.add(item.productId);
    }

    // Восстановление товаров

    for (const item of raw.items) {
      const { productId, quantity } = item;

      if (!catalog.has(productId)) {
        problems.push(`Товар ${productId} не найден в каталоге`);

        continue;
      }

      const product = catalog.get(productId);

      if (
        !product ||
        !Number.isSafeInteger(product.priceKopecks) ||
        product.priceKopecks <= 0 ||
        !Number.isSafeInteger(product.stock) ||
        product.stock < 0
      ) {
        problems.push(`Некорректные данные товара ${productId}`);

        continue;
      }

      if (product.stock === 0) {
        problems.push(`Товар ${productId} отсутствует на складе`);

        continue;
      }

      const allowedQuantity = Math.min(quantity, product.stock, 99);

      if (allowedQuantity !== quantity) {
        problems.push(
          `Количество ${productId} уменьшено ` +
            `с ${quantity} до ${allowedQuantity}`,
        );
      }

      for (let i = 0; i < allowedQuantity; i++) {
        cart.add({
          id: productId,
          priceKopecks: product.priceKopecks,
          stock: product.stock,
        });
      }
    }

    cart.setPromoCode(raw.promoCode);

    return { cart, problems };
  }
}
