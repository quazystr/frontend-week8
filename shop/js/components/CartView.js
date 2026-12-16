import { Component } from "./Component.js";
import { Money } from "../models/Money.js";

function element(tag, text = "") {
  const node = document.createElement(tag);

  node.textContent = text;

  return node;
}

function createButton(text, action, label) {
  const button = element("button", text);

  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", label);

  return button;
}

export class CartView extends Component {
  #store;
  #root = null;

  constructor(store) {
    super();

    this.#store = store;
  }

  onMount(root, signal) {
    this.#root = root;

    root.addEventListener("click", this.#handleClick, { signal });

    root.addEventListener("change", this.#handleChange, { signal });

    this.#store.addEventListener("statechange", this.render, { signal });

    this.render();
  }

  onDestroy() {
    this.#root = null;
  }

  #run(action, errorOutput) {
    errorOutput.textContent = "";

    try {
      action();
    } catch (error) {
      errorOutput.textContent = error.message;
    }
  }

  #handleClick = (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
      return;
    }

    const action = button.dataset.action;

    if (action === "clear") {
      const errorOutput = this.#root.querySelector('[data-role="cart-error"]');

      this.#run(() => this.#store.clear(), errorOutput);

      return;
    }

    const row = button.closest("[data-product-id]");

    if (!row) {
      return;
    }

    const productId = row.dataset.productId;

    const item = this.#store.snapshot.cart.items.find(
      (item) => item.productId === productId,
    );

    if (!item) {
      return;
    }

    const errorOutput = row.querySelector('[data-role="quantity-error"]');

    this.#run(() => {
      if (action === "plus") {
        this.#store.setQuantity(productId, item.quantity + 1);
      }

      if (action === "minus") {
        this.#store.setQuantity(productId, item.quantity - 1);
      }

      if (action === "remove") {
        this.#store.remove(productId);
      }
    }, errorOutput);
  };

  #handleChange = (event) => {
    const input = event.target;

    if (!input.matches('[data-role="quantity"]')) {
      return;
    }

    const row = input.closest("[data-product-id]");

    const productId = row.dataset.productId;

    const errorOutput = row.querySelector('[data-role="quantity-error"]');

    this.#run(
      () => this.#store.setQuantity(productId, Number(input.value)),
      errorOutput,
    );
  };

  render = () => {
    if (!this.#root) {
      return;
    }

    const { catalog, cart } = this.#store.snapshot;

    this.#root.replaceChildren();

    const heading = element("h2", "Корзина");

    heading.tabIndex = -1;

    this.#root.append(heading);

    if (catalog.status !== "ready") {
      this.#root.append(element("p", "Загрузка каталога..."));

      return;
    }

    if (cart.items.length === 0) {
      this.#root.append(element("p", "Корзина пуста"));
    }

    const list = document.createElement("ul");

    for (const item of cart.items) {
      const product = catalog.products.find(
        (product) => product.id === item.productId,
      );

      if (!product) {
        continue;
      }

      const row = document.createElement("li");

      row.dataset.productId = product.id;

      const title = element("h3", product.title);

      const price = Money.fromKopecks(product.priceKopecks).multiply(
        item.quantity,
      );

      const cost = element("p", price.format());

      const label = element("label", `Количество: ${product.title} `);

      const input = document.createElement("input");

      input.type = "number";
      input.min = "1";
      input.max = String(Math.min(product.stock, 99));
      input.step = "1";
      input.value = String(item.quantity);

      input.dataset.role = "quantity";

      label.append(input);

      const minus = createButton(
        "−",
        "minus",
        `Уменьшить количество ${product.title}`,
      );

      const plus = createButton(
        "+",
        "plus",
        `Увеличить количество ${product.title}`,
      );

      const remove = createButton(
        "Удалить",
        "remove",
        `Удалить ${product.title}`,
      );

      minus.disabled = item.quantity <= 1;

      plus.disabled = item.quantity >= Math.min(product.stock, 99);

      const errorOutput = element("p");

      errorOutput.dataset.role = "quantity-error";
      errorOutput.setAttribute("role", "alert");

      row.append(title, cost, label, minus, plus, remove, errorOutput);

      list.append(row);
    }

    const clear = createButton("Очистить корзину", "clear", "Очистить корзину");

    clear.disabled = cart.items.length === 0 && cart.promoCode === null;

    const errorOutput = element("p");

    errorOutput.dataset.role = "cart-error";
    errorOutput.setAttribute("role", "alert");

    const totals = this.#store.totals;

    const subtotal = element("p", `Сумма позиций: ${totals.subtotal.format()}`);

    const discount = element("p", `Скидка: ${totals.discount.format()}`);

    const payable = element("p", `К оплате: ${totals.payable.format()}`);

    payable.dataset.role = "payable";

    this.#root.append(list, clear, errorOutput, subtotal, discount, payable);
  };
}
