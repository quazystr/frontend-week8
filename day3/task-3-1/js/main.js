export class Counter {
  #value;
  #start;
  #step;

  constructor(start = 0, step = 1) {
    this.#value = start;
    this.#start = start;
    this.#step = step;
  }

  increment() {
    console.log("this:", this);

    this.#value += this.#step;
    return this.#value;
  }

  decrement() {
    this.#value -= this.#step;
    return this.#value;
  }

  reset() {
    this.#value = this.#start;
    return this.#value;
  }

  get value() {
    return this.#value;
  }
}

const counter = new Counter(10, 2);

const normal = document.getElementById("normal");
const event = document.getElementById("event");
const timer = document.getElementById("timer");

if (normal && event && timer) {
  // Обычный вызов

  normal.addEventListener("click", () => {
    console.log(counter.increment());
  });

  // Потеря контекста

  const fn = counter.increment;

  try {
    fn();
  } catch (error) {
    console.log(error.name, error.message);
  }

  // Передача метода напрямую

  event.addEventListener("click", counter.increment);

  timer.addEventListener("click", () => {
    setTimeout(counter.increment, 1000);
  });
}
