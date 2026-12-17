import { debounce } from "./debounce.js";
import { ValidationError } from "./errors.js";
import { Product } from "./models/Product.js";
import { CartStore } from "./store/CartStore.js";

import { CatalogView } from "./components/CatalogView.js";
import { CartView } from "./components/CartView.js";
import { PromoForm } from "./components/PromoForm.js";

import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

let passed = 0;
let total = 0;
let events = 0;

document.querySelector("h2").textContent = "6.6. Доступность и состояния";

function check(message, fn) {
  total++;

  let success = false;

  try {
    success = Boolean(fn());
  } catch (error) {
    console.error(message, error);
  }

  console.assert(success, message);

  if (success) {
    passed++;
  }
}

const store = new CartStore();

store.addEventListener("statechange", () => {
  events++;
});

const products = [
  Product.fromJSON({
    id: "cable",
    title: "USB-кабель",
    priceKopecks: 2990,
    stock: 10,
  }),

  Product.fromJSON({
    id: "mouse",
    title: "Мышь",
    priceKopecks: 149000,
    stock: 8,
  }),
];

const discounts = promos.map(createDiscount);

// Тестовые элементы добавляем в настоящий DOM,
// иначе проверка фокуса не будет работать.

const fixture = document.createElement("div");

const catalogRoot = document.createElement("section");
const cartRoot = document.createElement("section");
const promoRoot = document.createElement("section");

fixture.append(catalogRoot, cartRoot, promoRoot);

document.body.append(fixture);

const cartView = new CartView(store);

const catalogView = new CatalogView(store, cartView.announce);

const promoForm = new PromoForm(store, cartView.announce);

catalogView.mount(catalogRoot);
cartView.mount(cartRoot);
promoForm.mount(promoRoot);

function row(id = "cable") {
  return cartRoot.querySelector(`[data-product-id="${id}"]`);
}

function input(id = "cable") {
  return row(id).querySelector('[data-role="quantity"]');
}

function button(action, id = "cable") {
  return row(id).querySelector(`[data-action="${action}"]`);
}

function quantity(id = "cable") {
  return (
    store.snapshot.cart.items.find((item) => item.productId === id)?.quantity ??
    0
  );
}

function status() {
  return cartRoot.querySelector('[role="status"]');
}

function changeQuantity(value) {
  const field = input();

  field.focus();
  field.value = value;

  field.dispatchEvent(new Event("change", { bubbles: true }));
}

function submitPromo(code) {
  promoRoot.querySelector('[name="promo"]').value = code;

  promoRoot.querySelector("form").dispatchEvent(
    new Event("submit", {
      bubbles: true,
      cancelable: true,
    }),
  );
}

// 1. Состояние загрузки

check("Загрузка каталога показана текстом", () => {
  store.setLoading();

  return cartRoot.textContent.includes("Загрузка каталога");
});

// 2

check(
  "При загрузке role=status остаётся пустым",
  () => status().textContent === "",
);

// 3

check("Ошибка загрузки показана текстом", () => {
  store.setCatalogError("Ошибка сети");

  return (
    catalogRoot.textContent.includes("Ошибка сети") &&
    cartRoot.textContent.includes("Каталог не загружен")
  );
});

// 4

check("Пустая корзина показана текстом", () => {
  store.setLoading();
  store.setCatalog(products, discounts);

  const message = cartRoot.querySelector('[data-role="message"]');

  return !message.hidden && message.textContent === "Корзина пуста";
});

// 5

check(
  "Готовность каталога не объявляет итог",
  () => status().textContent === "",
);

// 6

check("Программное изменение не объявляет итог", () => {
  store.add("cable");

  return quantity() === 1 && status().textContent === "";
});

// 7. Доступные имена

check("Поле имеет label и описание ошибки", () => {
  const field = input();

  const error = row().querySelector('[data-role="quantity-error"]');

  return (
    field.labels[0].textContent.includes("USB-кабель") &&
    field.getAttribute("aria-describedby") === error.id
  );
});

// 8

check("Все кнопки имеют доступные имена", () =>
  ["plus", "minus", "remove"].every((action) =>
    button(action).getAttribute("aria-label").includes("USB-кабель"),
  ),
);

// 9. Фокус после увеличения

check("Плюс увеличивает количество и сохраняет фокус", () => {
  const plus = button("plus");

  plus.focus();
  plus.click();

  return (
    quantity() === 2 &&
    document.activeElement === plus &&
    button("plus") === plus &&
    status().textContent.includes(store.totals.payable.format())
  );
});

// 10

check("Минус сохраняет фокус на той же кнопке", () => {
  const minus = button("minus");

  minus.focus();
  minus.click();

  return quantity() === 1 && document.activeElement === minus;
});

// 11

check("Минус при количестве 1 не удаляет товар", () => {
  const minus = button("minus");
  const before = events;

  minus.click();

  return (
    quantity() === 1 &&
    minus.getAttribute("aria-disabled") === "true" &&
    events === before
  );
});

// 12

check("Enter применяет количество без потери фокуса", () => {
  const field = input();

  field.focus();
  field.value = "4";

  field.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    }),
  );

  return quantity() === 4 && document.activeElement === field;
});

// 13

check("Ручное изменение сохраняет исходный input", () => {
  const field = input();

  changeQuantity("3");

  return (
    quantity() === 3 && input() === field && document.activeElement === field
  );
});

// 14–17. Некорректное количество

for (const value of ["0", "-1", "1.5", ""]) {
  check(`Некорректный ввод ${JSON.stringify(value)}`, () => {
    const before = events;
    const previousStatus = status().textContent;
    const field = input();

    changeQuantity(value);

    const error = row().querySelector('[data-role="quantity-error"]');

    return (
      quantity() === 3 &&
      input().value === "3" &&
      error.textContent !== "" &&
      document.activeElement === field &&
      status().textContent === previousStatus &&
      events === before
    );
  });
}

// 18

check("Количество выше остатка отклоняется", () => {
  const before = events;

  changeQuantity("11");

  return quantity() === 3 && input().value === "3" && events === before;
});

// 19

check("Плюс сохраняет фокус при достижении stock", () => {
  store.setQuantity("cable", 9);

  const plus = button("plus");

  plus.focus();
  plus.click();

  return (
    quantity() === 10 &&
    document.activeElement === plus &&
    plus.getAttribute("aria-disabled") === "true"
  );
});

// 20

check("Недоступный плюс не изменяет корзину", () => {
  const before = events;

  button("plus").click();

  return quantity() === 10 && events === before;
});

// 21

check("Добавление из каталога объявляет итог", () => {
  const previous = status().textContent;

  catalogRoot.querySelector('[data-product-id="mouse"]').click();

  return (
    quantity("mouse") === 1 &&
    status().textContent !== previous &&
    status().textContent.includes(store.totals.payable.format())
  );
});

// 22

check("Применение промокода объявляет итог", () => {
  const previous = status().textContent;

  submitPromo("SALE15");

  return (
    store.snapshot.cart.promoCode === "SALE15" &&
    status().textContent !== previous &&
    status().textContent.includes(store.totals.payable.format())
  );
});

// 23

check("Ошибочный промокод не объявляет новый итог", () => {
  const previous = status().textContent;

  submitPromo("UNKNOWN");

  return (
    store.snapshot.cart.promoCode === "SALE15" &&
    status().textContent === previous
  );
});

// 24. Удаление и фокус

check("После удаления фокус переходит на следующую позицию", () => {
  button("remove", "cable").click();

  return quantity("cable") === 0 && document.activeElement === input("mouse");
});

// 25

check("После удаления последней позиции фокус на заголовке", () => {
  button("remove", "mouse").click();

  const heading = cartRoot.querySelector("h2");

  return (
    store.snapshot.cart.items.length === 0 &&
    heading.tabIndex === -1 &&
    document.activeElement === heading
  );
});

// 26

check("После удаления показана пустая корзина", () => {
  const message = cartRoot.querySelector('[data-role="message"]');

  return !message.hidden && message.textContent === "Корзина пуста";
});

// 27

check("Восстановление не объявляет новый итог", () => {
  const previous = status().textContent;
  const previousNode = status();

  store.restore({
    version: 1,

    items: [
      { productId: "cable", quantity: 1 },
      { productId: "mouse", quantity: 1 },
    ],

    promoCode: null,
  });

  return (
    quantity("cable") === 1 &&
    quantity("mouse") === 1 &&
    status() === previousNode &&
    status().textContent === previous
  );
});

// 28

check("Если следующей позиции нет, фокус на заголовке", () => {
  button("remove", "mouse").click();

  return (
    quantity("cable") === 1 &&
    document.activeElement === cartRoot.querySelector("h2")
  );
});

// 29

check("Изменение поля не перехватывает фокус после ухода с него", () => {
  const field = input();
  const plus = button("plus");

  field.value = "2";

  plus.focus();

  field.dispatchEvent(new Event("change", { bubbles: true }));

  return quantity() === 2 && document.activeElement === plus;
});

// 30

check("Магазин отклоняет изменяемый объект скидки", () => {
  const testStore = new CartStore();
  const discount = { code: "TEST", apply: (total) => total };

  try {
    testStore.setCatalog(products, [discount]);
  } catch (error) {
    return (
      error instanceof ValidationError &&
      error.field === "discounts" &&
      testStore.snapshot.catalog.status === "idle"
    );
  }

  return false;
});

// 31

check("debounce сохраняет this и аргументы последнего вызова", () => {
  const save = debounce(function (value) {
    this.value = value;
  });

  const first = { save, value: 0 };
  const second = { save, value: 0 };

  first.save(1);
  second.save(2);
  save.flush();

  return first.value === 0 && second.value === 2 && save.flush() === false;
});

// Очистка после тестов

catalogView.destroy();
cartView.destroy();
promoForm.destroy();

fixture.remove();

// Итог

const result = `Пройдено ${passed} из ${total} проверок`;

document.getElementById("result").textContent = result;

console.log(result);
