import { BindCounter, ArrowCounter, EventCounter } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function testCounter(Counter, method, own, prototype, uniqueCount) {
  const button = document.createElement("button");
  const counter = new Counter(button);

  // Начальное состояние

  check(counter.value === 0, "Начальное значение");

  // Расположение обработчика

  check(Object.hasOwn(counter, method) === own, "Собственный метод");

  check(method in Counter.prototype === prototype, "Метод в прототипе");

  // Работа обработчика

  button.click();
  button.click();

  check(counter.value === 2, "Два клика");
  check(button.textContent === "2", "Отображение");

  // Удаление обработчика

  counter.destroy();
  button.click();

  check(counter.value === 2, "После destroy");

  // Повторное удаление

  counter.destroy();
  button.click();

  check(counter.value === 2, "Повторный destroy");

  // Подсчёт уникальных функций

  const instances = [];

  for (let i = 0; i < 100; i++) {
    const button = document.createElement("button");

    instances.push(new Counter(button));
  }

  const methods = new Set(instances.map((instance) => instance[method]));

  console.log(Counter.name, methods.size);

  check(methods.size === uniqueCount, "Количество функций");

  // Очистка всех экземпляров

  instances.forEach((instance) => instance.destroy());
}

testCounter(BindCounter, "increment", true, true, 100);

testCounter(ArrowCounter, "increment", true, false, 100);

testCounter(EventCounter, "handleEvent", false, true, 1);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
