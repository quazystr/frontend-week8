// Способ 1. bind

export class BindCounter {
  #value = 0;
  #button;

  constructor(button) {
    this.#button = button;

    this.increment = this.increment.bind(this);

    button.addEventListener("click", this.increment);
  }

  increment() {
    this.#value++;
    this.#button.textContent = this.#value;
  }

  get value() {
    return this.#value;
  }

  destroy() {
    this.#button?.removeEventListener("click", this.increment);
    this.#button = null;
  }
}

// Способ 2. Стрелочное поле

export class ArrowCounter {
  #value = 0;
  #button;

  constructor(button) {
    this.#button = button;

    button.addEventListener("click", this.increment);
  }

  increment = () => {
    this.#value++;
    this.#button.textContent = this.#value;
  };

  get value() {
    return this.#value;
  }

  destroy() {
    this.#button?.removeEventListener("click", this.increment);
    this.#button = null;
  }
}

// Способ 3. handleEvent

export class EventCounter {
  #value = 0;
  #button;

  constructor(button) {
    this.#button = button;

    button.addEventListener("click", this);
  }

  handleEvent() {
    this.#value++;
    this.#button.textContent = this.#value;
  }

  get value() {
    return this.#value;
  }

  destroy() {
    this.#button?.removeEventListener("click", this);
    this.#button = null;
  }
}

// Демонстрация

const bindButton = document.getElementById("bind");
const arrowButton = document.getElementById("arrow");
const handleButton = document.getElementById("handle");
const destroyButton = document.getElementById("destroy");

if (bindButton && arrowButton && handleButton && destroyButton) {
  const bind = new BindCounter(bindButton);
  const arrow = new ArrowCounter(arrowButton);
  const event = new EventCounter(handleButton);

  console.log("Bind:", Object.hasOwn(bind, "increment"));
  console.log("Arrow:", Object.hasOwn(arrow, "increment"));
  console.log("Event:", Object.hasOwn(event, "handleEvent"));

  console.log("Bind prototype:", "increment" in BindCounter.prototype);
  console.log("Arrow prototype:", "increment" in ArrowCounter.prototype);
  console.log("Event prototype:", "handleEvent" in EventCounter.prototype);

  destroyButton.addEventListener(
    "click",
    () => {
      bind.destroy();
      arrow.destroy();
      event.destroy();

      console.log("Все обработчики удалены");
    },
    { once: true },
  );
}
