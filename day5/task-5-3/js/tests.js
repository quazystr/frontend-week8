import { Cart } from "./cart.js";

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

const cart = new Cart();

const product = {
  id: "keyboard",
  priceKopecks: 299000,
  stock: 3,
};

// Начальное состояние

check(cart.getItems().length === 0, "Корзина пуста");

// Добавление товара

cart.add(product);

check(cart.getItems()[0].quantity === 1, "Начальное количество");

check(cart.getItems()[0].priceKopecks === 299000, "Цена сохранена");

check(cart.getItems()[0].id === "keyboard", "Id сохранён");

// Повторное добавление

cart.add(product);

check(cart.getItems()[0].quantity === 2, "Количество увеличено");

check(cart.getItems().length === 1, "Нет дубликатов");

// Ограничение склада

cart.add(product);

checkThrows(() => cart.add(product), RangeError, "Превышение stock");

check(cart.getItems()[0].quantity === 3, "Количество сохранено после ошибки");

// Добавление другого товара

cart.add({
  id: "mouse",
  priceKopecks: 150000,
  stock: 5,
});

check(cart.getItems().length === 2, "Добавлена отдельная позиция");

// Защита массива

cart.getItems().push({
  id: "invalid",
  quantity: 1000,
});

check(cart.getItems().length === 2, "Внешний push не изменяет корзину");

// Защита объектов позиций

cart.getItems()[0].quantity = 1000;

check(cart.getItems()[0].quantity === 3, "Количество защищено");

cart.getItems()[0].priceKopecks = -100;

check(cart.getItems()[0].priceKopecks === 299000, "Цена защищена");

// Независимость копий

const snapshotA = cart.getItems();
const snapshotB = cart.getItems();

check(
  snapshotA !== snapshotB && snapshotA[0] !== snapshotB[0],
  "Массив и позиции являются копиями",
);

// Защита от изменения входного объекта

const externalProduct = {
  id: "monitor",
  priceKopecks: 1000000,
  stock: 2,
};

cart.add(externalProduct);

externalProduct.priceKopecks = -1;

check(
  cart.getItems().find((item) => item.id === "monitor").priceKopecks ===
    1000000,
  "Входной объект не связан с позицией",
);

// Некорректные данные

const invalidCart = new Cart();

checkThrows(
  () => invalidCart.add({ ...product, stock: 0 }),
  RangeError,
  "Нет товара на складе",
);

checkThrows(
  () => invalidCart.add({ ...product, priceKopecks: 0 }),
  RangeError,
  "Нулевая цена",
);

checkThrows(
  () => invalidCart.add({ ...product, priceKopecks: 1.5 }),
  RangeError,
  "Дробная цена",
);

checkThrows(
  () => invalidCart.add({ ...product, stock: -1 }),
  RangeError,
  "Отрицательный остаток",
);

checkThrows(
  () => invalidCart.add({ ...product, stock: 1.5 }),
  RangeError,
  "Дробный остаток",
);

checkThrows(
  () => invalidCart.add({ ...product, id: "" }),
  TypeError,
  "Пустой id",
);

checkThrows(() => invalidCart.add(null), TypeError, "Некорректный объект");

checkThrows(
  () => cart.add({ ...product, priceKopecks: 100 }),
  RangeError,
  "Противоречивые данные товара",
);

// Максимальное количество 99

const largeCart = new Cart();

const largeProduct = {
  id: "cable",
  priceKopecks: 10000,
  stock: 200,
};

for (let i = 0; i < 99; i++) {
  largeCart.add(largeProduct);
}

check(largeCart.getItems()[0].quantity === 99, "Допустимый максимум");

checkThrows(
  () => largeCart.add(largeProduct),
  RangeError,
  "Превышение максимума 99",
);

check(
  largeCart.getItems()[0].quantity === 99,
  "Максимальное количество сохранено",
);

check(invalidCart.getItems().length === 0, "Ошибки не повредили корзину");

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
