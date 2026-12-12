import { Counter } from "../../../day2/task-2-1/js/main.js";

import { Duration } from "../../../day2/task-2-2/js/main.js";

import { Money } from "../../task-5-2/js/money.js";

import {
  PercentDiscount,
  FixedDiscount,
  ThresholdDiscount,
  calculateTotal,
} from "../../../day4/task-4-2/js/main.js";

import { Store } from "../../../day4/task-4-3/js/main.js";

import { Cart } from "../../task-5-3/js/cart.js";

let passed = 0;
let total = 0;

const report = document.getElementById("report");
const result = document.getElementById("result");

// Инструменты тестирования

function group(title) {
  const heading = document.createElement("h2");

  heading.textContent = title;

  report.append(heading);
}

function check(condition, message) {
  total++;

  console.assert(condition, message);

  if (condition) {
    passed++;
  }

  const line = document.createElement("p");

  line.textContent = `${condition ? "✓" : "✗"} ${message}`;

  line.className = condition ? "passed" : "failed";

  report.append(line);
}

function test(message, fn) {
  let condition = false;

  try {
    condition = fn() === true;
  } catch (error) {
    console.error(message, error);
  }

  check(condition, message);
}

// 1. Counter

group("Counter — изменение и сброс значения");

test("increment увеличивает значение на step", () => {
  const counter = new Counter(5, 2);

  counter.increment();

  return counter.value === 7;
});

test("decrement уменьшает значение на step", () => {
  const counter = new Counter(5, 2);

  counter.decrement();

  return counter.value === 3;
});

test("reset возвращает начальное значение", () => {
  const counter = new Counter(5, 2);

  counter.increment();
  counter.reset();

  return counter.value === 5;
});

// 2. Duration

group("Duration — валидация и форматирование");

test("25 минут форматируются как 25:00", () => {
  const duration = new Duration(25);

  return duration.formatted === "25:00";
});

test("Сеттер принимает 90 минут", () => {
  const duration = new Duration(25);

  duration.minutes = 90;

  return duration.minutes === 90;
});

test("91 минута отклоняется без изменения состояния", () => {
  const duration = new Duration(25);

  try {
    duration.minutes = 91;
  } catch (error) {
    return error instanceof RangeError && duration.minutes === 25;
  }

  return false;
});

// 3. Money

group("Money — вычисления и неизменяемость");

test("Сложение 100 и 50 рублей", () => {
  const a = Money.fromRubles(100);
  const b = Money.fromRubles(50);

  return a.add(b).kopecks === 15000;
});

test("15% от 8970 копеек округляются до 1346", () => {
  const money = Money.fromKopecks(8970);

  return money.percent(15).kopecks === 1346;
});

test("multiply возвращает новый объект", () => {
  const original = Money.fromRubles(100);

  const multiplied = original.multiply(3);

  return (
    original.kopecks === 10000 &&
    multiplied.kopecks === 30000 &&
    original !== multiplied &&
    multiplied instanceof Money
  );
});

// 4. Discount

group("Discount — полиморфизм и порядок скидок");

test("Процентная скидка округляется правильно", () => {
  const discount = new PercentDiscount("SALE15", 15);

  return discount.apply(8970) === 7624;
});

test("Скидки применяются последовательно", () => {
  const discounts = [
    new FixedDiscount("FIXED", 1000),
    new PercentDiscount("SALE10", 10),
  ];

  return calculateTotal(10000, discounts) === 8100;
});

test("Порог проверяется по исходной сумме", () => {
  const discounts = [
    new FixedDiscount("FIXED", 1000),
    new ThresholdDiscount("LIMIT", 10000, 500),
  ];

  return calculateTotal(10000, discounts) === 8500;
});

// 5. Store

group("Store — события и защита состояния");

test("increment отправляет statechange", () => {
  const store = new Store();

  let calls = 0;

  const controller = new AbortController();

  store.addEventListener(
    "statechange",
    () => {
      calls++;
    },
    { signal: controller.signal },
  );

  try {
    store.increment();

    return calls === 1;
  } finally {
    controller.abort();
  }
});

test("abort снимает подписку", () => {
  const store = new Store();

  let calls = 0;

  const controller = new AbortController();

  store.addEventListener(
    "statechange",
    () => {
      calls++;
    },
    { signal: controller.signal },
  );

  controller.abort();

  store.increment();

  return calls === 0;
});

test("Внешнее изменение снимка не меняет Store", () => {
  const store = new Store();

  const snapshot = store.getSnapshot();

  snapshot.settings.theme = "dark";

  return store.getSnapshot().settings.theme === "light";
});

// 6. Cart

group("Cart — восстановление и проверка данных");

const catalog = new Map([["keyboard", { priceKopecks: 299000, stock: 3 }]]);

test("Неизвестный товар отбрасывается", () => {
  const { cart, problems } = Cart.fromJSON(
    {
      version: 1,
      items: [{ productId: "unknown", quantity: 1 }],
      promoCode: null,
    },
    catalog,
  );

  return cart.getItems().length === 0 && problems.length === 1;
});

test("Количество ограничивается остатком", () => {
  const { cart, problems } = Cart.fromJSON(
    {
      version: 1,
      items: [{ productId: "keyboard", quantity: 7 }],
      promoCode: null,
    },
    catalog,
  );

  return cart.getItems()[0].quantity === 3 && problems.length === 1;
});

test("Чужая версия возвращает пустую корзину", () => {
  const { cart, problems } = Cart.fromJSON(
    {
      version: 999,
      items: [],
      promoCode: null,
    },
    catalog,
  );

  return (
    cart instanceof Cart &&
    cart.getItems().length === 0 &&
    problems.length === 1
  );
});

// Итоговый результат

result.textContent = `Пройдено ${passed} из ${total} проверок`;

result.className = passed === total ? "passed" : "failed";

console.log(result.textContent);
