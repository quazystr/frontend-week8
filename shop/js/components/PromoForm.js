import { Component } from "./Component.js";

export class PromoForm extends Component {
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

    root.innerHTML = `
      <h2>Промокоды</h2>

      <p>SALE15 — скидка 15%</p>
      <p>MINUS500 — скидка 500 ₽</p>
      <p>FROM3000 — скидка 300 ₽ от 3000 ₽</p>

      <form>
        <label>
          Промокод
          <input name="promo" />
        </label>

        <button type="submit">
          Применить
        </button>

        <button type="button" data-action="reset">
          Сбросить
        </button>

        <p data-role="error" role="alert"></p>
      </form>

      <p data-role="active-promo"></p>
    `;

    root.addEventListener("submit", this.#handleSubmit, { signal });

    root.addEventListener("click", this.#handleClick, { signal });

    this.#store.addEventListener("statechange", this.render, { signal });

    this.render();
  }

  onDestroy() {
    this.#root = null;
  }

  #run(action) {
    const errorOutput = this.#root.querySelector('[data-role="error"]');

    errorOutput.textContent = "";

    try {
      const changed = action();

      if (changed) {
        this.#onAction();
      }
    } catch (error) {
      errorOutput.textContent = error.message;
    }
  }

  #handleSubmit = (event) => {
    event.preventDefault();

    const input = this.#root.querySelector('[name="promo"]');

    this.#run(() => this.#store.applyPromo(input.value.trim()));
  };

  #handleClick = (event) => {
    const button = event.target.closest('[data-action="reset"]');

    if (!button) {
      return;
    }

    this.#run(() => {
      const changed = this.#store.applyPromo(null);

      const input = this.#root.querySelector('[name="promo"]');

      input.value = "";
      input.focus();

      return changed;
    });
  };

  render = () => {
    if (!this.#root) {
      return;
    }

    const { catalog, cart } = this.#store.snapshot;

    const output = this.#root.querySelector('[data-role="active-promo"]');

    output.textContent = `Активный промокод: ${cart.promoCode ?? "нет"}`;

    const ready = catalog.status === "ready";

    this.#root.querySelector('[name="promo"]').disabled = !ready;

    this.#root.querySelector('[type="submit"]').disabled = !ready;

    this.#root.querySelector('[data-action="reset"]').disabled =
      !ready || cart.promoCode === null;
  };
}
