import { Component } from "./Component.js";
import { Money } from "../models/Money.js";

let nextErrorId = 0;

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
  #rows = new Map();

  constructor(store) {
    super();

    this.#store = store;
  }

  onMount(root, signal) {
    this.#root = root;

    root.innerHTML = `
      <h2 tabindex="-1">Корзина</h2>

      <p data-role="message"></p>

      <ul data-role="items"></ul>

      <button type="button" data-action="clear">
        Очистить корзину
      </button>

      <p data-role="cart-error" role="alert"></p>

      <div data-role="totals">
        <p data-role="subtotal"></p>
        <p data-role="discount"></p>
        <p data-role="payable"></p>
      </div>

      <p role="status" aria-atomic="true"></p>
    `;

    root.addEventListener("click", this.#handleClick, { signal });

    root.addEventListener("change", this.#handleChange, { signal });

    root.addEventListener("keydown", this.#handleKeydown, { signal });

    this.#store.addEventListener("statechange", this.render, { signal });

    this.render();
  }

  onDestroy() {
    this.#rows.clear();
    this.#root = null;
  }

  #find(role) {
    return this.#root.querySelector(`[data-role="${role}"]`);
  }

  announce = () => {
    if (!this.#root) {
      return;
    }

    const totals = this.#store.totals;

    const code = this.#store.snapshot.cart.promoCode ?? "нет";

    this.#root.querySelector('[role="status"]').textContent =
      `Сумма позиций: ${totals.subtotal.format()}. ` +
      `Скидка: ${totals.discount.format()}. ` +
      `К оплате: ${totals.payable.format()}. ` +
      `Промокод: ${code}.`;
  };

  #run(action, errorOutput) {
    errorOutput.textContent = "";

    try {
      const changed = action();

      if (changed) {
        this.announce();
      }

      return changed;
    } catch (error) {
      errorOutput.textContent = error.message;

      return false;
    }
  }

  #handleClick = (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button || button.getAttribute("aria-disabled") === "true") {
      return;
    }

    const action = button.dataset.action;

    if (action === "clear") {
      const changed = this.#run(
        () => this.#store.clear(),
        this.#find("cart-error"),
      );

      if (changed) {
        this.#root.querySelector("h2").focus();
      }

      return;
    }

    const rowNode = button.closest("[data-product-id]");

    if (!rowNode) {
      return;
    }

    const productId = rowNode.dataset.productId;
    const row = this.#rows.get(productId);

    const items = this.#store.snapshot.cart.items;

    const index = items.findIndex((item) => item.productId === productId);

    if (!row || index === -1) {
      return;
    }

    const item = items[index];

    if (action === "plus") {
      this.#run(
        () => this.#store.setQuantity(productId, item.quantity + 1),
        row.error,
      );
    }

    if (action === "minus") {
      this.#run(
        () => this.#store.setQuantity(productId, item.quantity - 1),
        row.error,
      );
    }

    if (action === "remove") {
      const nextId = items[index + 1]?.productId;

      const changed = this.#run(() => this.#store.remove(productId), row.error);

      if (changed) {
        const nextRow = this.#rows.get(nextId);

        const target = nextRow?.input ?? this.#root.querySelector("h2");

        target.focus();
      }
    }
  };

  #commitQuantity(input) {
    const node = input.closest("[data-product-id]");
    const productId = node.dataset.productId;

    const row = this.#rows.get(productId);

    const previous = this.#store.snapshot.cart.items.find(
      (item) => item.productId === productId,
    );

    if (!row || !previous) {
      return;
    }

    const changed = this.#run(
      () => this.#store.setQuantity(productId, Number(input.value)),
      row.error,
    );

    if (!changed) {
      input.value = String(previous.quantity);
    }
  }

  #handleChange = (event) => {
    if (event.target.matches('[data-role="quantity"]')) {
      this.#commitQuantity(event.target);
    }
  };

  #handleKeydown = (event) => {
    if (
      event.key === "Enter" &&
      event.target.matches('[data-role="quantity"]')
    ) {
      event.preventDefault();

      this.#commitQuantity(event.target);
    }
  };

  #createRow(product) {
    const node = element("li");
    node.dataset.productId = product.id;

    const title = element("h3");

    const cost = element("p");

    const label = element("label");
    const labelText = document.createTextNode("");

    const input = document.createElement("input");

    input.type = "number";
    input.min = "1";
    input.step = "1";
    input.dataset.role = "quantity";

    const error = element("p");

    error.id = `quantity-error-${++nextErrorId}`;
    error.dataset.role = "quantity-error";
    error.setAttribute("role", "alert");

    input.setAttribute("aria-describedby", error.id);

    label.append(labelText, input);

    const minus = createButton("−", "minus", "");
    const plus = createButton("+", "plus", "");
    const remove = createButton("Удалить", "remove", "");

    node.append(title, cost, label, minus, plus, remove, error);

    return {
      node,
      title,
      cost,
      labelText,
      input,
      minus,
      plus,
      remove,
      error,
    };
  }

  #updateRow(row, item, product) {
    const max = Math.min(product.stock, 99);

    row.title.textContent = product.title;

    row.labelText.textContent = `Количество: ${product.title} `;

    row.input.max = String(max);

    if (row.input.value !== String(item.quantity)) {
      row.input.value = String(item.quantity);
    }

    const price = Money.fromKopecks(product.priceKopecks).multiply(
      item.quantity,
    );

    row.cost.textContent = price.format();

    row.minus.setAttribute(
      "aria-label",
      `Уменьшить количество ${product.title}`,
    );

    row.plus.setAttribute(
      "aria-label",
      `Увеличить количество ${product.title}`,
    );

    row.remove.setAttribute("aria-label", `Удалить ${product.title}`);

    row.minus.setAttribute("aria-disabled", String(item.quantity <= 1));

    row.plus.setAttribute("aria-disabled", String(item.quantity >= max));
  }

  render = () => {
    if (!this.#root) {
      return;
    }

    const { catalog, cart } = this.#store.snapshot;

    const list = this.#find("items");
    const message = this.#find("message");
    const totalsOutput = this.#find("totals");

    const clear = this.#root.querySelector('[data-action="clear"]');

    const ready = catalog.status === "ready";

    list.hidden = !ready;
    totalsOutput.hidden = !ready;
    clear.hidden = !ready;

    if (!ready) {
      message.hidden = false;

      message.textContent =
        catalog.status === "error"
          ? "Каталог не загружен. Повторите попытку."
          : "Загрузка каталога...";

      return;
    }

    message.hidden = cart.items.length !== 0;
    message.textContent = "Корзина пуста";

    const activeIds = new Set(cart.items.map((item) => item.productId));

    // Удаляем только исчезнувшие позиции.

    for (const [id, row] of this.#rows) {
      if (!activeIds.has(id)) {
        row.node.remove();

        this.#rows.delete(id);
      }
    }

    // Создаём новые строки или обновляем существующие.

    for (const [index, item] of cart.items.entries()) {
      const product = catalog.products.find(
        (product) => product.id === item.productId,
      );

      if (!product) {
        continue;
      }

      let row = this.#rows.get(product.id);

      if (!row) {
        row = this.#createRow(product);

        this.#rows.set(product.id, row);
      }

      this.#updateRow(row, item, product);

      if (list.children[index] !== row.node) {
        list.insertBefore(row.node, list.children[index] ?? null);
      }
    }

    clear.disabled = cart.items.length === 0 && cart.promoCode === null;

    const totals = this.#store.totals;

    this.#find("subtotal").textContent =
      `Сумма позиций: ${totals.subtotal.format()}`;

    this.#find("discount").textContent = `Скидка: ${totals.discount.format()}`;

    this.#find("payable").textContent = `К оплате: ${totals.payable.format()}`;
  };
}
