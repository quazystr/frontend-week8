import { Component } from "./Component.js";
import { Money } from "../models/Money.js";

export class CatalogView extends Component {
  #store;
  #onAction;
  #root = null;

  constructor(store, onAction = () => {}) {
    super();

    this.#store = store;
    this.#onAction = onAction;
  }

  onMount(root, signal) {
    this.#root = root;

    root.addEventListener("click", this.#handleClick, { signal });

    this.#store.addEventListener("statechange", this.render, { signal });

    this.render();
  }

  onDestroy() {
    this.#root = null;
  }

  #handleClick = (event) => {
    const button = event.target.closest('[data-action="add"]');

    if (!button || button.getAttribute("aria-disabled") === "true") {
      return;
    }

    const errorOutput = this.#root.querySelector('[data-role="error"]');

    errorOutput.textContent = "";

    try {
      const changed = this.#store.add(button.dataset.productId);

      if (changed) {
        this.#onAction();
      }
    } catch (error) {
      errorOutput.textContent = error.message;
    }
  };

  render = () => {
    if (!this.#root) {
      return;
    }

    const { catalog, cart } = this.#store.snapshot;

    const focused = document.activeElement;

    const focusedId = this.#root.contains(focused)
      ? focused.dataset.productId
      : undefined;

    this.#root.replaceChildren();

    const heading = document.createElement("h2");

    heading.textContent = "Каталог";

    this.#root.append(heading);

    if (catalog.status !== "ready") {
      const status = document.createElement("p");

      status.textContent = catalog.error || "Загрузка каталога...";

      this.#root.append(status);

      return;
    }

    const list = document.createElement("ul");

    let focusTarget = null;

    for (const product of catalog.products) {
      const item = document.createElement("li");

      const title = document.createElement("h3");
      const price = document.createElement("p");
      const stock = document.createElement("p");
      const button = document.createElement("button");

      const quantity =
        cart.items.find((item) => item.productId === product.id)?.quantity ?? 0;

      title.textContent = product.title;

      price.textContent = Money.fromKopecks(product.priceKopecks).format();

      const availableStock = product.stock - quantity;

      stock.textContent =
        availableStock === 0
          ? "Нет доступных товаров"
          : `Доступно: ${availableStock} шт.`;

      button.type = "button";
      button.textContent = "Добавить в корзину";

      button.dataset.action = "add";
      button.dataset.productId = product.id;

      button.disabled = product.stock === 0;

      button.setAttribute(
        "aria-disabled",
        String(quantity >= Math.min(product.stock, 99)),
      );

      button.setAttribute("aria-label", `Добавить ${product.title} в корзину`);

      if (focusedId === product.id && !button.disabled) {
        focusTarget = button;
      }

      item.append(title, price, stock, button);

      list.append(item);
    }

    const errorOutput = document.createElement("p");

    errorOutput.dataset.role = "error";
    errorOutput.setAttribute("role", "alert");

    this.#root.append(list, errorOutput);

    focusTarget?.focus();
  };
}
