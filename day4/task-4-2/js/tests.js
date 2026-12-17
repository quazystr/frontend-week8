import {
  Discount,
  PercentDiscount,
  FixedDiscount,
  ThresholdDiscount,
  calculateTotal,
  demonstrateArrowError,
} from "./main.js";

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

const percent = new PercentDiscount("SALE15", 15);
const fixed = new FixedDiscount("FIX100", 10000);
const threshold = new ThresholdDiscount("BIG300", 300000, 30000);

// Базовый класс

checkThrows(
  () => new Discount("BASE").apply(10000),
  Error,
  "Базовый метод не реализован",
);

// Процентная скидка

check(percent.apply(8970) === 7624, "Процентная скидка");

check(8970 - percent.apply(8970) === 1346, "Округление скидки");

// Фиксированная скидка

check(fixed.apply(20000) === 10000, "Фиксированная скидка");

check(fixed.apply(5000) === 0, "Итог не меньше нуля");

// Пороговая скидка

check(threshold.apply(299999) === 299999, "Сумма ниже порога");

check(threshold.apply(300000) === 270000, "Сумма равна порогу");

check(
  threshold.apply(250000, 310000) === 220000,
  "Проверка первоначальной суммы",
);

// Последовательное применение

check(
  calculateTotal(400000, [percent, fixed, threshold]) === 300000,
  "Все скидки",
);

const smallFixed = new FixedDiscount("FIX10", 1000);

check(
  calculateTotal(10000, [smallFixed, percent]) === 7650,
  "Сначала фиксированная",
);

check(
  calculateTotal(10000, [percent, smallFixed]) === 7500,
  "Сначала процентная",
);

check(calculateTotal(10000, []) === 10000, "Без скидок");

check(calculateTotal(0, [percent, fixed, threshold]) === 0, "Нулевая сумма");

// super.describe()

check(
  percent.describe() === "Промокод SALE15: минус 15%",
  "Описание процентной скидки",
);

check(
  fixed.describe() === "Промокод FIX100: минус 100 ₽",
  "Описание фиксированной скидки",
);

check(
  threshold.describe() === "Промокод BIG300: от 3000 ₽ — минус 300 ₽",
  "Описание пороговой скидки",
);

// Глубина наследования

check(
  [PercentDiscount, FixedDiscount, ThresholdDiscount].every(
    (Class) => Object.getPrototypeOf(Class.prototype) === Discount.prototype,
  ),
  "Прямые наследники",
);

// Стрелочное поле и super

checkThrows(
  demonstrateArrowError,
  TypeError,
  "Стрелочное поле недоступно через super",
);

// Некорректные входы

checkThrows(() => calculateTotal(-100, []), RangeError, "Отрицательная сумма");

checkThrows(
  () => new PercentDiscount("BAD", 101),
  RangeError,
  "Некорректный процент",
);

checkThrows(
  () => new FixedDiscount("BAD", -100),
  RangeError,
  "Некорректная фиксированная скидка",
);

checkThrows(
  () => new ThresholdDiscount("BAD", -100, 100),
  RangeError,
  "Некорректный порог",
);

// Параметры нельзя изменить в обход проверок конструктора.

checkThrows(() => {
  percent.percent = -10;
}, TypeError, "Процент защищён от изменения");

checkThrows(() => {
  fixed.amount = -100;
}, TypeError, "Сумма фиксированной скидки защищена");

checkThrows(() => {
  threshold.threshold = 0;
}, TypeError, "Порог скидки защищён");

checkThrows(() => {
  threshold.amount = -100;
}, TypeError, "Сумма пороговой скидки защищена");

check(
  percent.apply(10000) === 8500 &&
    fixed.apply(20000) === 10000 &&
    threshold.apply(200000) === 200000 &&
    threshold.apply(300000) === 270000,
  "После попыток записи расчёты остались прежними",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
