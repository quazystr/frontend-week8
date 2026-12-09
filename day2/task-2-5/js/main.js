export class Counter {
  #value;
  #start;
  #step;

  label = "Счётчик";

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

// Обращение к классу до объявления

export function accessBeforeDeclaration() {
  const result = EarlyCounter;

  class EarlyCounter {}

  return result;
}

// Демонстрация

const counter = new Counter(5);

// Проверка типа класса

console.log("Тип класса:", typeof Counter);

// Свойства прототипа

console.log("Прототип:", Object.getOwnPropertyNames(Counter.prototype));

// Свойства экземпляра

console.log("Object.keys:", Object.keys(counter));

for (const key in counter) {
  console.log("for...in:", key);
}

console.log("JSON:", JSON.stringify(counter));

console.log("Reflect.ownKeys:", Reflect.ownKeys(counter));

// Вызов без new

try {
  Counter();
} catch (error) {
  console.log("Без new:", error.name);
}

// Обращение до объявления

try {
  accessBeforeDeclaration();
} catch (error) {
  console.log("До объявления:", error.name);
}

// Попытка изменить геттер

try {
  counter.value = 10;
} catch (error) {
  console.log("Изменение value:", error.name);
}

console.log("Значение:", counter.value);
