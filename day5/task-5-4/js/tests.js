import { Cart } from "../../task-5-3/js/cart.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;

  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const catalog = new Map([
  ["keyboard", { priceKopecks: 299000, stock: 3 }],
  ["mouse", { priceKopecks: 150000, stock: 5 }],
  ["monitor", { priceKopecks: 1000000, stock: 0 }],
  ["cable", { priceKopecks: 10000, stock: 200 }],
]);

function restore(items, promoCode = null) {
  return Cart.fromJSON(
    {
      version: 1,
      items,
      promoCode,
    },
    catalog,
  );
}

// Корректное восстановление

const valid = restore([{ productId: "keyboard", quantity: 2 }], "SALE15");

check(valid.cart instanceof Cart, "Восстановлен экземпляр Cart");

check(valid.problems.length === 0, "Нет проблем при корректных данных");

check(valid.cart.getItems()[0].quantity === 2, "Количество восстановлено");

check(
  valid.cart.getItems()[0].priceKopecks === 299000,
  "Цена получена из каталога",
);

check(valid.cart.promoCode === "SALE15", "Промокод восстановлен");

// Сериализация

const serialized = JSON.parse(JSON.stringify(valid.cart));

check(serialized.version === 1, "Версия формата");

check(
  JSON.stringify(serialized.items) ===
    JSON.stringify([{ productId: "keyboard", quantity: 2 }]),
  "Сохраняются только id и количество",
);

// Повторное восстановление

const roundtrip = Cart.fromJSON(serialized, catalog);

check(
  JSON.stringify(roundtrip.cart) === JSON.stringify(valid.cart),
  "Полный цикл сериализации и восстановления",
);

// Защита состояния

const snapshot = valid.cart.toJSON();

snapshot.items[0].quantity = 1000;

check(
  valid.cart.getItems()[0].quantity === 2,
  "toJSON не раскрывает внутренние позиции",
);

// Неизвестный товар

const unknown = restore([{ productId: "unknown", quantity: 1 }]);

check(
  unknown.cart.getItems().length === 0 && unknown.problems.length === 1,
  "Неизвестный товар отброшен",
);

// Товар отсутствует на складе

const unavailable = restore([{ productId: "monitor", quantity: 1 }]);

check(
  unavailable.cart.getItems().length === 0 && unavailable.problems.length === 1,
  "Товар с нулевым stock отброшен",
);

// Превышение остатка

const limited = restore([{ productId: "keyboard", quantity: 10 }]);

check(
  limited.cart.getItems()[0].quantity === 3 && limited.problems.length === 1,
  "Количество уменьшено до stock",
);

// Максимум 99

const maximum = restore([{ productId: "cable", quantity: 150 }]);

check(
  maximum.cart.getItems()[0].quantity === 99 && maximum.problems.length === 1,
  "Количество ограничено до 99",
);

// Смешанные данные

const mixed = restore([
  { productId: "unknown", quantity: 1 },
  { productId: "monitor", quantity: 1 },
  { productId: "mouse", quantity: 2 },
]);

check(
  mixed.cart.getItems().length === 1 &&
    mixed.cart.getItems()[0].id === "mouse" &&
    mixed.cart.getItems()[0].quantity === 2 &&
    mixed.problems.length === 2,
  "Корректный товар сохранён, остальные отброшены",
);

// Семь испорченных входов

const invalidInputs = [
  null,

  "Некорректная строка",

  {
    version: 999,
    items: [],
    promoCode: null,
  },

  {
    version: 1,
    items: "invalid",
    promoCode: null,
  },

  {
    version: 1,
    items: [
      { productId: "keyboard", quantity: 1 },
      { productId: "mouse", quantity: 1.5 },
    ],
    promoCode: null,
  },

  {
    version: 1,
    items: [
      { productId: "keyboard", quantity: 1 },
      { productId: "keyboard", quantity: 2 },
    ],
    promoCode: null,
  },

  {
    version: 1,
    items: [],
    promoCode: "UNKNOWN",
  },
];

for (const [index, raw] of invalidInputs.entries()) {
  const restored = Cart.fromJSON(raw, catalog);

  check(
    restored.cart instanceof Cart &&
      restored.cart.getItems().length === 0 &&
      restored.cart.promoCode === null,
    `Испорченный вход ${index + 1}: пустая корзина`,
  );

  check(
    restored.problems.length === 1 && typeof restored.problems[0] === "string",
    `Испорченный вход ${index + 1}: одна проблема`,
  );
}

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
