export class FormWatcher {
  #controller = new AbortController();
  #counts = { input: 0, submit: 0, reset: 0 };
  #outputs;

  constructor(form, outputs) {
    this.#outputs = outputs;
    const types = Object.keys(this.#counts);

    for (const type of types) {
      this.#outputs[type].textContent = "0";
    }

    for (const type of types) {
      form.addEventListener(type, this, { signal: this.#controller.signal });
    }
  }

  handleEvent(event) {
    const type = event.type;
    if (type === "submit") event.preventDefault();

    this.#counts[type]++;
    this.#outputs[type].textContent = this.#counts[type];
  }

  destroy() {
    this.#controller.abort();
  }
}

const form = document.querySelector("form");

if (form) {
  const watcher = new FormWatcher(form, {
    input: document.querySelector("#input"),
    submit: document.querySelector("#submit"),
    reset: document.querySelector("#reset"),
  });

  document.querySelector("#stop").addEventListener("click", () => {
    watcher.destroy();
  });
}
