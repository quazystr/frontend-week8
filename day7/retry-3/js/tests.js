import {
  Discount, PercentDiscount, FixedDiscount, ThresholdDiscount,
  calculateTotal, PromoLabel,
} from "./main.js";

let total = 0;
let passed = 0;

function check(ok, label) {
  total++;
  if (ok) passed++;
  console.assert(ok, label);
  const row = document.createElement("li");
  row.textContent = (ok ? "✓ " : "Ошибка — ") + label;
  document.querySelector("ol").append(row);
}

function throws(action, Type) {
  try {
    action();
    return false;
  } catch (error) {
    return error instanceof Type;
  }
}

const sale = new PercentDiscount("SALE15", 15);
const fixed = new FixedDiscount("MINUS100", 10000);
const limit = new ThresholdDiscount("FROM3000", 300000, 30000);
check(throws(() => new Discount("A").apply(100), Error), "Базовый метод требует реализации");
check(sale.describe() === "Промокод SALE15: минус 15%", "Описание через super");
check(8970 - sale.apply(8970) === 1346, "Округление скидки до копейки");
check(calculateTotal(300000, [sale, fixed, limit]) === 215000, "Порог по исходной сумме");
check(calculateTotal(300000, [fixed, sale, limit]) === 216500, "Порядок влияет на расчёт");
check(limit.apply(299999) === 299999, "Ниже порога");
check(calculateTotal(500, [fixed]) === 0, "Итог не уходит в минус");
check(throws(() => new PercentDiscount("X", -10), RangeError), "Отрицательный процент отклонён");
sale.percent = -10;
fixed.amount = -1;
limit.threshold = 0;
check(sale.apply(10000) === 8500 && fixed.apply(20000) === 10000 &&
  limit.apply(50000) === 50000, "Внешние свойства не меняют приватные поля");
const label = new PromoLabel();
check(Object.hasOwn(label, "text") && label.text() === "Скидка", "Стрелочное поле экземпляра");
check(throws(() => label.readParent(), TypeError), "Через super поле недоступно");

document.querySelector("#result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
