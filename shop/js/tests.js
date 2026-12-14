import { Product } from "./models/Product.js";
import { Money } from "./models/Money.js";
import { Cart } from "./models/Cart.js";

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

const raw = {
  id: "cable",
  title: "USB-кабель",
  priceKopecks: 2990,
  stock: 10,
};

const product = Product.fromJSON(raw);

// Создание экземпляра

check(product instanceof Product, "Экземпляр Product");

check(product.id === "cable", "Id товара");

check(product.title === "USB-кабель", "Название");

check(product.priceKopecks === 2990, "Цена");

check(product.stock === 10, "Остаток");

// Запрет прямого создания

checkThrows(() => new Product(), TypeError, "Создание только через fromJSON");

// Валидация

checkThrows(() => Product.fromJSON(null), TypeError, "Некорректный объект");

checkThrows(() => Product.fromJSON({ ...raw, id: "" }), TypeError, "Пустой id");

checkThrows(
  () => Product.fromJSON({ ...raw, title: "   " }),
  TypeError,
  "Пустое название",
);

checkThrows(
  () => Product.fromJSON({ ...raw, priceKopecks: 0 }),
  RangeError,
  "Нулевая цена",
);

checkThrows(
  () => Product.fromJSON({ ...raw, priceKopecks: 1.5 }),
  RangeError,
  "Дробная цена",
);

checkThrows(
  () => Product.fromJSON({ ...raw, stock: -1 }),
  RangeError,
  "Отрицательный остаток",
);

checkThrows(
  () => Product.fromJSON({ ...raw, stock: 1.5 }),
  RangeError,
  "Дробный остаток",
);

check(
  Product.fromJSON({ ...raw, stock: 0 }).stock === 0,
  "Нулевой остаток допустим",
);

// Неизменяемость

raw.priceKopecks = -100;

check(product.priceKopecks === 2990, "Изменение raw не влияет на Product");

check(
  Reflect.set(product, "stock", 100) === false && product.stock === 10,
  "Остаток защищён от изменения",
);

// Совместимость с Cart

const cart = new Cart();

cart.add(product);
cart.add(product);
cart.add(product);

const items = cart.getItems();

check(
  items.length === 1 && items[0].quantity === 3,
  "Одна позиция с количеством 3",
);

// Совместимость с Money

const sum = items.reduce((total, item) => {
  const price = Money.fromKopecks(item.priceKopecks);

  return total.add(price.multiply(item.quantity));
}, Money.fromKopecks(0));

check(sum instanceof Money && sum.kopecks === 8970, "Точный расчёт стоимости");

// Итог

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
