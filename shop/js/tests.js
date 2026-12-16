import { Component } from "./components/Component.js";
import { CatalogView } from "./components/CatalogView.js";
import { CartView } from "./components/CartView.js";
import { PromoForm } from "./components/PromoForm.js";

import { Product } from "./models/Product.js";
import { CartStore } from "./store/CartStore.js";

import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

let passed = 0;
let total = 0;

document.querySelector("h2").textContent = "6.4. Компоненты-классы";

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

// Тестовый наследник Component

class TestComponent extends Component {
  mounts = 0;
  destroys = 0;
  events = 0;
  signal = null;
  abortedOnDestroy = false;

  onMount(root, signal) {
    this.mounts++;
    this.signal = signal;

    root.addEventListener("test", this.#handleEvent, { signal });
  }

  onDestroy() {
    this.destroys++;

    this.abortedOnDestroy = this.signal.aborted;
  }

  #handleEvent = () => {
    this.events++;
  };
}

const root = document.createElement("div");
const component = new TestComponent();

// 1

check(
  "Конструктор не вызывает onMount",
  () => component.mounts === 0 && component.signal === null,
);

// 2

check(
  "Первый mount создаёт подписки",
  () => component.mount(root) === true && component.mounts === 1,
);

const firstSignal = component.signal;

// 3

check(
  "Повторный mount ничего не делает",
  () =>
    component.mount(root) === false &&
    component.mounts === 1 &&
    component.signal === firstSignal,
);

// 4

check("Обработчик выполняется ровно один раз", () => {
  root.dispatchEvent(new Event("test"));

  return component.events === 1;
});

// 5

check(
  "destroy отменяет сигнал до onDestroy",
  () =>
    component.destroy() === true &&
    firstSignal.aborted &&
    component.abortedOnDestroy &&
    component.destroys === 1,
);

// 6

check("После destroy обработчик не вызывается", () => {
  root.dispatchEvent(new Event("test"));

  return component.events === 1;
});

// 7

check(
  "Повторный destroy ничего не делает",
  () => component.destroy() === false && component.destroys === 1,
);

// 8

check(
  "Повторный mount создаёт новый сигнал",
  () =>
    component.mount(root) === true &&
    component.signal !== firstSignal &&
    !component.signal.aborted,
);

// 9

check("После повторного mount подписка работает", () => {
  root.dispatchEvent(new Event("test"));

  return component.events === 2;
});

// 10

check("Некорректный root вызывает TypeError", () => {
  try {
    new Component().mount(null);
  } catch (error) {
    return error instanceof TypeError;
  }

  return false;
});

component.destroy();

// Интеграционные тесты компонентов

const store = new CartStore();

const products = [
  Product.fromJSON({
    id: "cable",
    title: "USB-кабель",
    priceKopecks: 2990,
    stock: 10,
  }),

  Product.fromJSON({
    id: "monitor",
    title: "Монитор",
    priceKopecks: 1999000,
    stock: 0,
  }),
];

store.setCatalog(products, promos.map(createDiscount));

const catalogRoot = document.createElement("div");
const cartRoot = document.createElement("div");
const promoRoot = document.createElement("div");

const catalogView = new CatalogView(store);
const cartView = new CartView(store);
const promoForm = new PromoForm(store);

catalogView.mount(catalogRoot);
cartView.mount(cartRoot);
promoForm.mount(promoRoot);

function quantity() {
  return (
    store.snapshot.cart.items.find((item) => item.productId === "cable")
      ?.quantity ?? 0
  );
}

function addButton() {
  return catalogRoot.querySelector('[data-product-id="cable"]');
}

function quantityInput() {
  return cartRoot.querySelector('[data-role="quantity"]');
}

function clickCart(action) {
  cartRoot.querySelector(`[data-action="${action}"]`).click();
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

// 11

check(
  "Каталог отображает все товары",
  () => catalogRoot.querySelectorAll('[data-action="add"]').length === 2,
);

// 12

check(
  "Товар без остатка нельзя добавить",
  () => catalogRoot.querySelector('[data-product-id="monitor"]').disabled,
);

// 13

check("Кнопка каталога добавляет товар", () => {
  addButton().click();

  return quantity() === 1;
});

// 14

check("Повторный mount не дублирует добавление", () => {
  catalogView.mount(catalogRoot);

  addButton().click();

  return quantity() === 2;
});

// 15

check("CartView реагирует на statechange", () => quantityInput().value === "2");

// 16

check("Кнопка плюс увеличивает количество", () => {
  clickCart("plus");

  return quantity() === 3 && quantityInput().value === "3";
});

// 17

check("Кнопка минус уменьшает количество", () => {
  clickCart("minus");

  return quantity() === 2;
});

// 18

check("Некорректное количество отклоняется", () => {
  const input = quantityInput();

  input.value = "0";

  input.dispatchEvent(new Event("change", { bubbles: true }));

  return (
    quantity() === 2 &&
    cartRoot.querySelector('[data-role="quantity-error"]').textContent !== ""
  );
});

// 19

check("PromoForm применяет промокод", () => {
  submitPromo("SALE15");

  return (
    store.snapshot.cart.promoCode === "SALE15" &&
    store.totals.payable.kopecks === 5083 &&
    cartRoot
      .querySelector('[data-role="payable"]')
      .textContent.includes(store.totals.payable.format())
  );
});

// 20

check("Ошибка промокода не сбрасывает скидку", () => {
  submitPromo("UNKNOWN");

  return (
    store.snapshot.cart.promoCode === "SALE15" &&
    promoRoot.querySelector('[data-role="error"]').textContent !== ""
  );
});

// 21

check("CatalogView не перерисовывается после destroy", () => {
  catalogView.destroy();

  const previous = catalogRoot.firstElementChild;

  store.setQuantity("cable", 3);

  return catalogRoot.firstElementChild === previous;
});

// 22

check("Отключённый CatalogView не обрабатывает click", () => {
  addButton().click();

  return quantity() === 3;
});

// 23

check("CartView не перерисовывается после destroy", () => {
  cartView.destroy();

  store.setQuantity("cable", 4);

  return quantityInput().value === "3" && quantity() === 4;
});

// 24

check("PromoForm не обновляется после destroy", () => {
  promoForm.destroy();

  store.applyPromo("MINUS500");

  return promoRoot
    .querySelector('[data-role="active-promo"]')
    .textContent.includes("SALE15");
});

// 25

check("Компоненты работают после повторного mount", () => {
  catalogView.mount(catalogRoot);
  cartView.mount(cartRoot);
  promoForm.mount(promoRoot);

  addButton().click();

  return (
    quantity() === 5 &&
    quantityInput().value === "5" &&
    promoRoot
      .querySelector('[data-role="active-promo"]')
      .textContent.includes("MINUS500")
  );
});

// 26

check("Кнопка удаления удаляет позицию", () => {
  clickCart("remove");

  return (
    store.snapshot.cart.items.length === 0 &&
    cartRoot.textContent.includes("Корзина пуста")
  );
});

// 27

check("Кнопка сброса удаляет промокод", () => {
  promoRoot.querySelector('[data-action="reset"]').click();

  return store.snapshot.cart.promoCode === null;
});

// Очистка подписок

catalogView.destroy();
cartView.destroy();
promoForm.destroy();

// Итог

const result = `Пройдено ${passed} из ${total} проверок`;

document.getElementById("result").textContent = result;

console.log(result);
