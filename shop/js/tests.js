import { Money } from "./models/Money.js";
import { Product } from "./models/Product.js";
import { CartStore } from "./store/CartStore.js";
import { ValidationError } from "./errors.js";

import { Discount } from "./discounts/Discount.js";
import { PercentDiscount } from "./discounts/PercentDiscount.js";
import { FixedDiscount } from "./discounts/FixedDiscount.js";
import { ThresholdDiscount } from "./discounts/ThresholdDiscount.js";
import { createDiscount } from "./discounts/createDiscount.js";
import { promos } from "./discounts/promos.js";

let passed = 0;
let total = 0;

document.querySelector("h2").textContent = "6.3. Скидки и полиморфизм";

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

const discounts = promos.map(createDiscount);

const [percent, fixed, threshold] = discounts;

// Фабрика и наследование

check(
  percent instanceof PercentDiscount && percent instanceof Discount,
  "Процентная скидка создана фабрикой",
);

check(
  fixed instanceof FixedDiscount && fixed instanceof Discount,
  "Фиксированная скидка создана фабрикой",
);

check(
  threshold instanceof ThresholdDiscount && threshold instanceof Discount,
  "Пороговая скидка создана фабрикой",
);

check(percent.code === "SALE15", "Промокод сохранён");

checkThrows(
  () =>
    createDiscount({
      code: "UNKNOWN",
      type: "unknown",
    }),
  ValidationError,
  "Неизвестный тип скидки",
);

checkThrows(
  () =>
    createDiscount({
      code: "INVALID",
      type: "toString",
    }),
  ValidationError,
  "Словарь защищён от унаследованных свойств",
);

checkThrows(
  () =>
    createDiscount({
      code: "INVALID",
      type: "fixed",
      amountKopecks: -100,
    }),
  ValidationError,
  "Некорректная сумма скидки",
);

checkThrows(
  () => percent.apply(8970),
  ValidationError,
  "apply принимает только Money",
);

// Процентная скидка

const original = Money.fromKopecks(8970);
const discounted = percent.apply(original);

check(discounted instanceof Money, "apply возвращает Money");

check(
  discounted.kopecks === 7624 && original.subtract(discounted).kopecks === 1346,
  "SALE15 округляет скидку до 1346 копеек",
);

check(
  original.kopecks === 8970 && original !== discounted,
  "Исходный Money не изменяется",
);

// Фиксированная скидка

check(
  fixed.apply(Money.fromKopecks(8970)).kopecks === 0,
  "Итог не становится отрицательным",
);

check(
  fixed.apply(Money.fromKopecks(100000)).kopecks === 50000,
  "Фиксированная скидка 500 рублей",
);

// Пороговая скидка

check(
  threshold.apply(Money.fromKopecks(299999)).kopecks === 299999,
  "Ниже порога скидка не применяется",
);

check(
  threshold.apply(Money.fromKopecks(300000)).kopecks === 270000,
  "Скидка применяется на границе порога",
);

check(
  threshold.apply(Money.fromKopecks(400000)).kopecks === 370000,
  "Скидка применяется выше порога",
);

// Интеграция с CartStore

const product = Product.fromJSON({
  id: "cable",
  title: "USB-кабель",
  priceKopecks: 2990,
  stock: 10,
});

const store = new CartStore();

let events = 0;

store.addEventListener("statechange", () => {
  events++;
});

store.setCatalog([product], discounts);

store.add("cable");
store.add("cable");
store.add("cable");

check(
  store.totals.subtotal instanceof Money &&
    store.totals.subtotal.kopecks === 8970,
  "Три товара дают ровно 8970 копеек",
);

check(
  store.totals.discount.kopecks === 0 && store.totals.payable.kopecks === 8970,
  "Без промокода скидка отсутствует",
);

const beforePromo = events;

store.applyPromo("SALE15");

check(
  store.totals.discount.kopecks === 1346 &&
    store.totals.payable.kopecks === 7624,
  "CartStore рассчитывает процентную скидку",
);

check(
  events === beforePromo + 1,
  "Применение промокода отправляет одно событие",
);

// Неизвестный промокод

const beforeUnknown = events;

let rejected = false;

try {
  store.applyPromo("UNKNOWN");
} catch (error) {
  rejected = error instanceof ValidationError;
}

check(
  rejected &&
    store.snapshot.cart.promoCode === "SALE15" &&
    store.totals.payable.kopecks === 7624 &&
    events === beforeUnknown,
  "Неизвестный промокод сохраняет действующий",
);

// Замена промокода

store.applyPromo("MINUS500");

check(
  store.snapshot.cart.promoCode === "MINUS500" &&
    store.totals.payable.kopecks === 0,
  "Новый промокод заменяет предыдущий",
);

// Пересчёт при изменении количества

store.setQuantity("cable", 4);

check(
  store.totals.subtotal.kopecks === 11960 &&
    store.totals.discount.kopecks === 11960 &&
    store.totals.payable.kopecks === 0,
  "Скидка пересчитывается при изменении количества",
);

// Сброс промокода

store.applyPromo(null);

check(
  store.snapshot.cart.promoCode === null &&
    store.totals.discount.kopecks === 0 &&
    store.totals.payable.kopecks === 11960,
  "Сброс промокода восстанавливает полную стоимость",
);

// Чтение totals не отправляет события

const beforeRead = events;

const totalsA = store.totals;
const totalsB = store.totals;

check(
  events === beforeRead && totalsA.payable.equals(totalsB.payable),
  "Чтение итогов не изменяет состояние",
);

// Итог

const result = `Пройдено ${passed} из ${total} проверок`;

document.getElementById("result").textContent = result;

console.log(result);
