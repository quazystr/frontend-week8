export class Store extends EventTarget {
  #state = {
    count: 0,
    settings: {
      theme: "light",
    },
  };

  constructor() {
    super();
  }

  getSnapshot() {
    return structuredClone(this.#state);
  }

  increment() {
    this.#state.count++;

    this.#notify();
  }

  setTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
      throw new RangeError("Некорректная тема");
    }

    if (this.#state.settings.theme === theme) {
      return false;
    }

    this.#state.settings.theme = theme;

    this.#notify();

    return true;
  }

  #notify() {
    this.dispatchEvent(
      new CustomEvent("statechange", {
        detail: this.getSnapshot(),
      }),
    );
  }
}

// Демонстрация

const incrementButton = document.getElementById("increment");
const themeButton = document.getElementById("theme");
const abortButton = document.getElementById("abort");

const outputA = document.getElementById("subscriber-a");
const outputB = document.getElementById("subscriber-b");

if (incrementButton && themeButton && abortButton && outputA && outputB) {
  const store = new Store();

  const controllerA = new AbortController();
  const controllerB = new AbortController();

  function render(output, state) {
    output.textContent = JSON.stringify(state, null, 2);
  }

  store.addEventListener(
    "statechange",
    (event) => {
      render(outputA, event.detail);

      console.log("Подписчик A:", event.detail);
    },
    { signal: controllerA.signal },
  );

  store.addEventListener(
    "statechange",
    (event) => {
      render(outputB, event.detail);

      console.log("Подписчик B:", event.detail);
    },
    { signal: controllerB.signal },
  );

  incrementButton.addEventListener("click", () => {
    store.increment();
  });

  themeButton.addEventListener("click", () => {
    const { settings } = store.getSnapshot();

    store.setTheme(settings.theme === "light" ? "dark" : "light");
  });

  abortButton.addEventListener("click", () => {
    controllerA.abort();

    abortButton.disabled = true;

    console.log("Подписчик A отключён");
  });

  render(outputA, store.getSnapshot());
  render(outputB, store.getSnapshot());
}
