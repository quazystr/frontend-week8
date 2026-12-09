import { Counter, accessBeforeDeclaration } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function checkThrows(fn, ErrorType, message) {
  let correctError = false;

  try {
    fn();
  } catch (error) {
    correctError = error instanceof ErrorType;
  }

  check(correctError, message);
}

const counter = new Counter(5);

// Тип класса

check(typeof Counter === "function", "Тип класса");
check(counter instanceof Counter, "Экземпляр");

// Свойства прототипа

check(
  Object.getOwnPropertyNames(Counter.prototype).includes("increment"),
  "Метод в прототипе",
);

check(!Object.hasOwn(counter, "increment"), "Метод не является собственным");

// Публичное поле

check(Object.hasOwn(counter, "label"), "Публичное поле");

check(Object.keys(counter).join() === "label", "Object.keys");

// Проверка приватности

const keys = [];

for (const key in counter) {
  keys.push(key);
}

check(keys.join() === "label", "for...in");

check(Reflect.ownKeys(counter).join() === "label", "Reflect.ownKeys");

check(JSON.stringify(counter) === '{"label":"Счётчик"}', "Сериализация");

check(!Object.hasOwn(counter, "#value"), "Приватное поле скрыто");

// Проверка ошибок

checkThrows(() => Counter(), TypeError, "Вызов без new");

checkThrows(accessBeforeDeclaration, ReferenceError, "Обращение до объявления");

checkThrows(
  () => {
    counter.value = 10;
  },
  TypeError,
  "Геттер без сеттера",
);

check(counter.value === 5, "Состояние сохранено");

// Проверка работы методов

check(counter.increment() === 6, "Увеличение");
check(counter.decrement() === 5, "Уменьшение");

counter.increment();

check(counter.reset() === 5, "Сброс");

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
