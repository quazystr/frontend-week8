// Фабрика с замыканием

export function createCounter(start = 0, step = 1) {
  let value = start;

  return {
    increment() {
      value += step;
      return value;
    },

    decrement() {
      value -= step;
      return value;
    },

    reset() {
      value = start;
      return value;
    },

    getValue() {
      return value;
    },
  };
}

// Класс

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

// Создание экземпляров

const c1 = new Counter(10, 2);
const c2 = new Counter(0, 5);

const f1 = createCounter(10, 2);
const f2 = createCounter(0, 5);

// Проверка поведения

console.log("Класс:", c1.increment());
console.log("Фабрика:", f1.increment());

console.log("Класс:", c1.value);
console.log("Фабрика:", f1.getValue());

console.log("Методы класса:", c1.increment === c2.increment);
console.log("Методы фабрики:", f1.increment === f2.increment);

console.log("Собственный метод:", Object.hasOwn(c1, "increment"));

console.log("Экземпляр класса:", c1 instanceof Counter);
console.log("Объект фабрики:", f1 instanceof Counter);
