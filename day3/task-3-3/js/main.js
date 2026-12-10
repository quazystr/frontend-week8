export class FormWatcher {
  #form;
  #output;

  #inputCount = 0;
  #submitCount = 0;
  #resetCount = 0;

  constructor(form, output) {
    this.#form = form;
    this.#output = output;

    form.addEventListener("input", this);
    form.addEventListener("submit", this);
    form.addEventListener("reset", this);

    this.render();
  }

  handleEvent(event) {
    switch (event.type) {
      case "input":
        this.#inputCount++;
        break;

      case "submit":
        event.preventDefault();
        this.#submitCount++;
        break;

      case "reset":
        this.#resetCount++;
        break;

      default:
        return;
    }

    this.render();
  }

  get counts() {
    return {
      input: this.#inputCount,
      submit: this.#submitCount,
      reset: this.#resetCount,
    };
  }

  render() {
    if (!this.#output) return;

    this.#output.textContent =
      `Ввод: ${this.#inputCount}\n` +
      `Отправка: ${this.#submitCount}\n` +
      `Сброс: ${this.#resetCount}`;
  }

  destroy() {
    if (!this.#form) return;

    this.#form.removeEventListener("input", this);
    this.#form.removeEventListener("submit", this);
    this.#form.removeEventListener("reset", this);

    this.#form = null;
    this.#output = null;
  }
}

// Демонстрация

const form = document.getElementById("form");
const stats = document.getElementById("stats");
const destroyButton = document.getElementById("destroy");

if (form && stats && destroyButton) {
  const watcher = new FormWatcher(form, stats);

  destroyButton.addEventListener(
    "click",
    () => {
      watcher.destroy();
      console.log("Обработчики удалены");
    },
    { once: true },
  );
}
