import { Component } from "./Component.js";
import { Money } from "../models/Money.js";

export class CatalogView extends Component {
  #store;
  #root = null;

  constructor(store) {
    super();

    this.#store = store;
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

    if (!button) {
      return;
    }

    const errorOutput = this.#root.querySelector('[data-role="error"]');

    errorOutput.textContent = "";

    try {
      this.#store.add(button.dataset.productId);
    } catch (error) {
      errorOutput.textContent = error.message;
    }
  };

  render = () => {
    if (!this.#root) {
      return;
    }

    const { catalog, cart } = this.#store.snapshot;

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

      stock.textContent = `Остаток: ${product.stock}`;

      button.type = "button";
      button.textContent = "Добавить в корзину";

      button.dataset.action = "add";
      button.dataset.productId = product.id;

      button.disabled = quantity >= Math.min(product.stock, 99);

      button.setAttribute("aria-label", `Добавить ${product.title} в корзину`);

      item.append(title, price, stock, button);

      list.append(item);
    }

    const errorOutput = document.createElement("p");

    errorOutput.dataset.role = "error";
    errorOutput.setAttribute("role", "alert");

    this.#root.append(list, errorOutput);
  };
}
