import { Product } from "./models/Product.js";
import { Money } from "./models/Money.js";
import { CartStore } from "./store/CartStore.js";
import { ValidationError } from "./errors.js";

const store = new CartStore();

const catalogElement = document.getElementById("catalog");
const result = document.getElementById("result");
const errorOutput = document.getElementById("error");
const eventsOutput = document.getElementById("events");

const quantity = document.getElementById("quantity");
const promo = document.getElementById("promo");

const controller = new AbortController();
const options = { signal: controller.signal };

let events = 0;

function render() {
  const snapshot = store.snapshot;

  catalogElement.replaceChildren();

  for (const product of snapshot.catalog.products) {
    const li = document.createElement("li");

    const price = Money.fromKopecks(product.priceKopecks);

    li.textContent =
      `${product.title} — ${price.format()}` + ` — остаток: ${product.stock}`;

    catalogElement.append(li);
  }

  result.textContent = JSON.stringify(snapshot.cart, null, 2);

  eventsOutput.textContent = `Количество событий statechange: ${events}`;
}

store.addEventListener(
  "statechange",
  (event) => {
    events++;

    console.count("statechange");
    console.dir(event.detail);

    render();
  },
  options,
);

function run(action) {
  errorOutput.textContent = "";

  try {
    action();
  } catch (error) {
    if (error instanceof ValidationError) {
      errorOutput.textContent = error.message;
    } else {
      errorOutput.textContent = "Неожиданная ошибка";
    }

    console.error(error);
  }
}

function listen(id, action) {
  document
    .getElementById(id)
    .addEventListener("click", () => run(action), options);
}

listen("add", () => store.add("cable"));

listen("set-quantity", () =>
  store.setQuantity("cable", Number(quantity.value)),
);

listen("remove", () => store.remove("cable"));

listen("clear", () => store.clear());

listen("apply-promo", () => store.applyPromo(promo.value.trim()));

async function init() {
  try {
    const response = await fetch("./data/products.json");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = await response.json();

    const products = raw.map((item) => Product.fromJSON(item));

    // Временные данные промокодов до задания 6.3
    const discounts = [
      { code: "SALE15" },
      { code: "MINUS500" },
      { code: "FROM3000" },
    ];

    store.setCatalog(products, discounts);
  } catch (error) {
    errorOutput.textContent = error.message;

    console.error(error);
  }
}

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) {
      controller.abort();
    }
  },
  options,
);

render();

init();
