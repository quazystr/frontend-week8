import { fetchProducts } from "./api.js";
import { readCart, writeCart, CART_KEY } from "./storage.js";
import { debounce } from "./debounce.js";

import { NetworkError, StorageError, ValidationError } from "./errors.js";

import { Product } from "./models/Product.js";
import { CartStore } from "./store/CartStore.js";
import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

let passed = 0;
let total = 0;

document.querySelector("h2").textContent =
  "6.5. Загрузка каталога и сохранение";

async function check(message, fn) {
  total++;

  let success = false;

  try {
    success = Boolean(await fn());
  } catch (error) {
    console.error(message, error);
  }

  console.assert(success, message);

  if (success) {
    passed++;
  }
}

async function throws(fn, ErrorType, validate = () => true) {
  try {
    await fn();
  } catch (error) {
    return error instanceof ErrorType && validate(error);
  }

  return false;
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const rawProduct = {
  id: "cable",
  title: "USB-кабель",
  priceKopecks: 2990,
  stock: 10,
};

const product = Product.fromJSON(rawProduct);
const discounts = promos.map(createDiscount);

// API

// 1

await check("API возвращает экземпляры Product", async () => {
  let requestedUrl;

  const products = await fetchProducts(async (url) => {
    requestedUrl = url;

    return {
      ok: true,
      status: 200,
      json: async () => [rawProduct],
    };
  });

  return (
    requestedUrl === "./data/products.json" &&
    products.length === 1 &&
    products[0] instanceof Product
  );
});

// 2

await check("Сетевая ошибка сохраняет cause", async () => {
  const cause = new TypeError("Failed to fetch");

  return throws(
    () =>
      fetchProducts(async () => {
        throw cause;
      }),
    NetworkError,
    (error) => error.status === null && error.cause === cause,
  );
});

// 3

await check("HTTP 404 оборачивается в NetworkError", () =>
  throws(
    () =>
      fetchProducts(async () => ({
        ok: false,
        status: 404,
      })),
    NetworkError,
    (error) => error.status === 404 && error.cause instanceof Error,
  ),
);

// 4

await check("Ошибка JSON каталога сохраняется в cause", () =>
  throws(
    () =>
      fetchProducts(async () => ({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError("Invalid JSON");
        },
      })),
    NetworkError,
    (error) => error.cause instanceof SyntaxError,
  ),
);

// 5

await check("Некорректная структура каталога отклоняется", () =>
  throws(
    () =>
      fetchProducts(async () => ({
        ok: true,
        status: 200,
        json: async () => ({}),
      })),
    NetworkError,
    (error) => error.cause instanceof TypeError,
  ),
);

// Storage

// Поддельное хранилище для тестов.
// Реальный localStorage магазина не изменяется.

const data = new Map();

const memoryStorage = {
  getItem(key) {
    return data.get(key) ?? null;
  },

  setItem(key, value) {
    data.set(key, value);
  },
};

const savedCart = {
  version: 1,

  items: [
    {
      productId: "cable",
      quantity: 3,
    },
  ],

  promoCode: "SALE15",
};

// 6

await check(
  "Отсутствующий ключ возвращает undefined",
  () => readCart(memoryStorage) === undefined,
);

// 7

await check("Корзина записывается и читается", () => {
  writeCart(savedCart, memoryStorage);

  const raw = readCart(memoryStorage);

  return (
    raw.version === 1 &&
    raw.items[0].quantity === 3 &&
    raw.promoCode === "SALE15"
  );
});

// 8

await check("Испорченный JSON вызывает StorageError", () => {
  data.set(CART_KEY, "broken json");

  return throws(
    () => readCart(memoryStorage),
    StorageError,
    (error) => error.key === CART_KEY && error.cause instanceof SyntaxError,
  );
});

// 9

await check("Ошибка чтения сохраняет исходную причину", () => {
  const cause = new Error("Access denied");

  return throws(
    () =>
      readCart({
        getItem() {
          throw cause;
        },
      }),
    StorageError,
    (error) => error.cause === cause,
  );
});

// 10

await check("Ошибка записи вызывает StorageError", () => {
  const cause = new Error("Quota exceeded");

  return throws(
    () =>
      writeCart(savedCart, {
        setItem() {
          throw cause;
        },
      }),
    StorageError,
    (error) => error.key === CART_KEY && error.cause === cause,
  );
});

// Debounce

const calls = [];

const delayed = debounce((value) => {
  calls.push(value);
}, 20);

// 11

await check("Debounce не выполняет функцию сразу", () => {
  for (let i = 1; i <= 10; i++) {
    delayed(i);
  }

  return calls.length === 0;
});

// 12

await check("Десять вызовов объединяются в один", async () => {
  await wait(80);

  return calls.length === 1 && calls[0] === 10;
});

// 13

await check("Flush выполняет последний ожидающий вызов", () => {
  delayed(11);
  delayed(12);

  return delayed.flush() === true && calls.length === 2 && calls[1] === 12;
});

// 14

await check("После flush таймер не вызывает функцию повторно", async () => {
  await wait(80);

  return calls.length === 2;
});

// 15

await check(
  "Flush без ожидающего вызова возвращает false",
  () => delayed.flush() === false && calls.length === 2,
);

// Состояния каталога

const store = new CartStore();

let events = 0;

store.addEventListener("statechange", () => {
  events++;
});

// 16

await check(
  "Начало загрузки меняет idle на loading",
  () =>
    store.snapshot.catalog.status === "idle" &&
    store.setLoading() === true &&
    store.snapshot.catalog.status === "loading" &&
    events === 1,
);

// 17

await check(
  "Ошибка загрузки меняет статус на error",
  () =>
    store.setCatalogError("Ошибка сети") === true &&
    store.snapshot.catalog.status === "error" &&
    store.snapshot.catalog.error === "Ошибка сети" &&
    events === 2,
);

// 18

await check(
  "Повторная загрузка очищает ошибку",
  () =>
    store.setLoading() === true &&
    store.snapshot.catalog.status === "loading" &&
    store.snapshot.catalog.error === null &&
    events === 3,
);

// 19

await check("Восстановление до ready запрещено", () =>
  throws(() => store.restore(savedCart), ValidationError),
);

// 20

await check("Успешная загрузка переводит каталог в ready", () => {
  store.setCatalog([product], discounts);

  return (
    store.snapshot.catalog.status === "ready" &&
    store.snapshot.catalog.error === null &&
    events === 4
  );
});

// Восстановление корзины

// 21

await check("Корзина и промокод восстанавливаются", () => {
  const problems = store.restore(savedCart);

  return (
    problems.length === 0 &&
    store.snapshot.cart.items[0].quantity === 3 &&
    store.snapshot.cart.promoCode === "SALE15" &&
    store.totals.subtotal.kopecks === 8970 &&
    store.totals.payable.kopecks === 7624
  );
});

// 22

await check("Исчезнувшие товары и остатки проверяются", () => {
  const problems = store.restore({
    version: 1,

    items: [
      {
        productId: "missing",
        quantity: 1,
      },
      {
        productId: "cable",
        quantity: 20,
      },
    ],

    promoCode: null,
  });

  return (
    problems.length === 2 &&
    store.snapshot.cart.items.length === 1 &&
    store.snapshot.cart.items[0].quantity === 10
  );
});

// 23

await check("Неизвестная версия отклоняется", () => {
  const problems = store.restore({
    version: 999,
    items: [],
    promoCode: null,
  });

  return problems.length > 0 && store.snapshot.cart.items.length === 0;
});

// 24

await check("Другие промокоды тоже восстанавливаются", () => {
  const problems = store.restore({
    ...savedCart,
    promoCode: "FROM3000",
  });

  return problems.length === 0 && store.snapshot.cart.promoCode === "FROM3000";
});

// 25

await check("Сохраняются только необходимые данные", () => {
  const raw = store.getSavedCart();

  raw.items[0].quantity = 1000;

  return (
    raw.version === 1 &&
    raw.items[0].priceKopecks === undefined &&
    raw.items[0].stock === undefined &&
    store.snapshot.cart.items[0].quantity === 3
  );
});

// 26

await check("Сохранение и восстановление работают вместе", () => {
  store.restore(savedCart);

  const save = debounce((raw) => {
    writeCart(raw, memoryStorage);
  }, 300);

  save(store.getSavedCart());
  save.flush();

  const newStore = new CartStore();

  newStore.setCatalog(
    [
      Product.fromJSON({
        ...rawProduct,
        priceKopecks: 3990,
      }),
    ],
    discounts,
  );

  const problems = newStore.restore(readCart(memoryStorage));

  return (
    problems.length === 0 &&
    newStore.snapshot.cart.items[0].quantity === 3 &&
    newStore.snapshot.cart.promoCode === "SALE15" &&
    newStore.totals.subtotal.kopecks === 11970
  );
});

// Итог

const result = `Пройдено ${passed} из ${total} проверок`;

document.getElementById("result").textContent = result;

console.log(result);
