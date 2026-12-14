import { CartStore } from "./store/CartStore.js";
import { Product } from "./models/Product.js";
import { Money } from "./models/Money.js";
import { ValidationError } from "./errors.js";

let passed = 0;
let total = 0;
let events = 0;

function check(condition, message) {
  total++;

  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const store = new CartStore();

store.addEventListener("statechange", () => {
  events++;
});

const product = Product.fromJSON({
  id: "cable",
  title: "USB-кабель",
  priceKopecks: 2990,
  stock: 10,
});

const unavailable = Product.fromJSON({
  id: "monitor",
  title: "Монитор",
  priceKopecks: 1999000,
  stock: 0,
});

function quantity() {
  return store.snapshot.cart.items[0]?.quantity;
}

function changed(fn) {
  const before = events;

  return fn() === true && events === before + 1;
}

function rejected(fn) {
  const before = store.snapshot;
  const beforeEvents = events;

  try {
    fn();
  } catch (error) {
    const after = store.snapshot;

    const sameItems =
      before.cart.items.length === after.cart.items.length &&
      before.cart.items.every(
        (item, index) =>
          item.productId === after.cart.items[index].productId &&
          item.quantity === after.cart.items[index].quantity,
      );

    return (
      error instanceof ValidationError &&
      sameItems &&
      before.cart.promoCode === after.cart.promoCode &&
      before.catalog.status === after.catalog.status &&
      before.catalog.products.length === after.catalog.products.length &&
      before.catalog.products.every(
        (item, index) => item === after.catalog.products[index],
      ) &&
      events === beforeEvents
    );
  }

  return false;
}

// Начальное состояние

check(store instanceof EventTarget, "CartStore наследуется от EventTarget");

check(store.snapshot.catalog.status === "idle", "Начальный статус idle");

check(
  rejected(() => store.add("cable")),
  "Добавление до загрузки запрещено",
);

// Загрузка каталога

const products = [product, unavailable];

store.setCatalog(products, [{ code: "SALE15" }, { code: "MINUS500" }]);

check(
  store.snapshot.catalog.status === "ready" && events === 1,
  "Каталог загружен, отправлено одно событие",
);

check(
  store.snapshot.catalog.products[0] === product,
  "Product передаётся по ссылке",
);

products.pop();
store.snapshot.catalog.products.pop();

check(store.snapshot.catalog.products.length === 2, "Массив каталога защищён");

// Добавление товаров

check(
  changed(() => store.add("cable")) && quantity() === 1,
  "Добавление отправляет одно событие",
);

check(
  changed(() => store.add("cable")) &&
    quantity() === 2 &&
    store.snapshot.cart.items.length === 1,
  "Повторное добавление увеличивает количество",
);

// Изменение количества

check(
  changed(() => store.setQuantity("cable", 4)) && quantity() === 4,
  "Количество изменено, отправлено одно событие",
);

const beforeNoop = events;

check(
  store.setQuantity("cable", 4) === false && events === beforeNoop,
  "Неизменившееся количество не отправляет событие",
);

// Некорректные значения

for (const value of [0, -1, 1.5, ""]) {
  check(
    rejected(() => store.setQuantity("cable", value)),
    `Некорректное количество: ${JSON.stringify(value)}`,
  );
}

check(
  rejected(() => store.setQuantity("cable", 11)),
  "Превышение остатка отклоняется",
);

check(
  rejected(() => store.add("unknown")),
  "Неизвестный товар отклоняется",
);

// Защита snapshot

const snapshot = store.snapshot;

snapshot.cart.items[0].quantity = 1000;

snapshot.cart.items.push({
  productId: "invalid",
});

check(
  quantity() === 4 && store.snapshot.cart.items.length === 1,
  "Snapshot не раскрывает состояние",
);

// Защита данных события

store.addEventListener(
  "statechange",
  (event) => {
    event.detail.cart.items[0].quantity = 1000;
  },
  { once: true },
);

check(
  changed(() => store.setQuantity("cable", 5)) && quantity() === 5,
  "Изменение event.detail не влияет на состояние",
);

// Промокоды

check(
  changed(() => store.applyPromo("SALE15")) &&
    store.snapshot.cart.promoCode === "SALE15",
  "Промокод применён",
);

check(
  rejected(() => store.applyPromo("UNKNOWN")) &&
    store.snapshot.cart.promoCode === "SALE15",
  "Неизвестный промокод не сбрасывает предыдущий",
);

const beforePromo = events;

check(
  store.applyPromo("SALE15") === false && events === beforePromo,
  "Повторное применение не отправляет событие",
);

check(
  changed(() => store.applyPromo("MINUS500")) &&
    store.snapshot.cart.promoCode === "MINUS500",
  "Новый промокод заменяет предыдущий",
);

// Удаление и очистка

check(
  changed(() => store.remove("cable")) &&
    store.snapshot.cart.items.length === 0,
  "Позиция удалена, отправлено одно событие",
);

check(
  changed(() => store.clear()) &&
    store.snapshot.cart.items.length === 0 &&
    store.snapshot.cart.promoCode === null,
  "Очистка сбрасывает промокод",
);

const beforeClear = events;

check(
  store.clear() === false && events === beforeClear,
  "Очистка пустой корзины не отправляет событие",
);

// structuredClone и Product

const clonedProduct = structuredClone(product);

check(
  !(clonedProduct instanceof Product) &&
    clonedProduct.priceKopecks === undefined,
  "structuredClone теряет прототип и поля Product",
);

// JSON и Product

const parsedProduct = JSON.parse(JSON.stringify(product));

check(
  !(parsedProduct instanceof Product) &&
    parsedProduct.priceKopecks === undefined,
  "JSON не сохраняет экземпляр Product",
);

// structuredClone и Money

const money = Money.fromKopecks(2990);
const clonedMoney = structuredClone(money);

check(
  !(clonedMoney instanceof Money) && clonedMoney.kopecks === undefined,
  "structuredClone не сохраняет экземпляр Money",
);

// JSON и Money

const parsedMoney = JSON.parse(JSON.stringify(money));

check(
  !(parsedMoney instanceof Money) && parsedMoney.kopecks === undefined,
  "JSON не сохраняет экземпляр Money",
);

// Недоступный товар

check(
  rejected(() => store.add("monitor")),
  "Товар с нулевым stock отклоняется",
);

// Итог

const result = `Пройдено ${passed} из ${total} проверок`;

document.getElementById("result").textContent = result;

console.log(result);
