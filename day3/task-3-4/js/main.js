export class ToggleView {
  #active = false;
  #root = null;
  #button = null;
  #controller = null;

  #onClick = () => {
    this.#active = !this.#active;
    this.render();
  };

  get active() {
    return this.#active;
  }

  get mounted() {
    return this.#controller !== null;
  }

  mount(root) {
    if (this.mounted) return false;

    if (!(root instanceof HTMLElement)) {
      throw new TypeError("Ожидается DOM-элемент");
    }

    const button = root.querySelector("button");

    if (!button) {
      throw new TypeError("Кнопка не найдена");
    }

    this.#root = root;
    this.#button = button;
    this.#controller = new AbortController();

    this.#button.addEventListener("click", this.#onClick, {
      signal: this.#controller.signal,
    });

    this.render();

    return true;
  }

  render() {
    if (!this.#button) return;

    this.#button.textContent = this.#active ? "Включено" : "Выключено";
  }

  destroy() {
    if (!this.mounted) return;

    this.#controller.abort();

    this.#controller = null;
    this.#root = null;
    this.#button = null;
  }
}

// Демонстрация

const root = document.getElementById("root");
const mountButton = document.getElementById("mount");
const destroyButton = document.getElementById("destroy");

if (root && mountButton && destroyButton) {
  const view = new ToggleView();

  view.mount(root);

  mountButton.addEventListener("click", () => {
    console.log("Mount:", view.mount(root));
  });

  destroyButton.addEventListener("click", () => {
    view.destroy();
    console.log("Компонент уничтожен");
  });
}
