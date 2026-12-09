import { Counter, createCounter } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const c1 = new Counter(10, 2);
const c2 = new Counter(0, 5);

const f1 = createCounter(10, 2);
const f2 = createCounter(0, 5);

// Проверка класса

check(c1.value === 10, "Начальное значение");
check(c1.increment() === 12, "Увеличение");
check(c1.decrement() === 10, "Уменьшение");

c1.increment();

check(c1.reset() === 10, "Сброс");
check(c2.value === 0, "Независимое состояние");

// Проверка фабрики

check(f1.getValue() === 10, "Начальное значение фабрики");
check(f1.increment() === 12, "Увеличение фабрики");
check(f1.decrement() === 10, "Уменьшение фабрики");

f1.increment();

check(f1.reset() === 10, "Сброс фабрики");
check(f2.getValue() === 0, "Независимость фабрики");

// Проверка прототипов

check(c1.increment === c2.increment, "Общий метод");
check(f1.increment !== f2.increment, "Разные методы");

check(!Object.hasOwn(c1, "increment"), "Метод класса находится в прототипе");

check(Object.hasOwn(f1, "increment"), "Собственный метод фабрики");

check(c1 instanceof Counter, "Экземпляр класса");
check(!(f1 instanceof Counter), "Объект фабрики");

// Проверка потери контекста

const classIncrement = c1.increment;

let contextLost = false;

try {
  classIncrement();
} catch (error) {
  contextLost = error instanceof TypeError;
}

check(contextLost, "Потеря this у метода класса");

const factoryIncrement = f1.increment;

check(factoryIncrement() === 12, "Фабрика работает без this");

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
