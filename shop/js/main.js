import { Product } from "./models/Product.js";
import { Money } from "./models/Money.js";
import { CartStore } from "./store/CartStore.js";
import { ValidationError } from "./errors.js";
import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

const store = new CartStore();

const catalogElement = document.getElementById("catalog");
const result = document.getElementById("result");
const errorOutput = document.getElementById("error");
const promoError = document.getElementById("promo-error");
const eventsOutput = document.getElementById("events");

const quantity = document.getElementById("quantity");
const promo = document.getElementById("promo");

const subtotalOutput = document.getElementById("subtotal");
const discountOutput = document.getElementById("discount");
const payableOutput = document.getElementById("payable");
const activePromo = document.getElementById("active-promo");

const controller = new AbortController();
const options = { signal: controller.signal };

let events = 0;

function render() {
  const snapshot = store.snapshot;
  const totals = store.totals;

  catalogElement.replaceChildren();

  for (const product of snapshot.catalog.products) {
    const li = document.createElement("li");

    const price = Money.fromKopecks(product.priceKopecks);

    li.textContent =
      `${product.title} — ${price.format()}` + ` — остаток: ${product.stock}`;

    catalogElement.append(li);
  }

  result.textContent = JSON.stringify(snapshot.cart, null, 2);

  subtotalOutput.textContent = totals.subtotal.format();
  discountOutput.textContent = totals.discount.format();
  payableOutput.textContent = totals.payable.format();

  activePromo.textContent = `Активный промокод: ${snapshot.cart.promoCode ?? "нет"}`;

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

function run(action, output = errorOutput) {
  output.textContent = "";

  try {
    action();
  } catch (error) {
    output.textContent =
      error instanceof ValidationError ? error.message : "Неожиданная ошибка";

    console.error(error);
  }
}

function listen(id, action, output = errorOutput) {
  document
    .getElementById(id)
    .addEventListener("click", () => run(action, output), options);
}

listen("add", () => store.add("cable"));

listen("set-quantity", () =>
  store.setQuantity("cable", Number(quantity.value)),
);

listen("remove", () => store.remove("cable"));

listen("clear", () => store.clear());

listen("apply-promo", () => store.applyPromo(promo.value.trim()), promoError);

listen("remove-promo", () => store.applyPromo(null), promoError);

async function init() {
  try {
    const response = await fetch("./data/products.json");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = await response.json();

    const products = raw.map((item) => Product.fromJSON(item));

    const discounts = promos.map(createDiscount);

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
