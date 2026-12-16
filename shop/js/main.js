import { Product } from "./models/Product.js";
import { CartStore } from "./store/CartStore.js";

import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

import { CatalogView } from "./components/CatalogView.js";
import { CartView } from "./components/CartView.js";
import { PromoForm } from "./components/PromoForm.js";

const store = new CartStore();

const catalogView = new CatalogView(store);
const cartView = new CartView(store);
const promoForm = new PromoForm(store);

catalogView.mount(document.getElementById("catalog"));

cartView.mount(document.getElementById("cart"));

promoForm.mount(document.getElementById("promo"));

const params = new URLSearchParams(window.location.search);

if (params.has("debug")) {
  window.shopDebug = {
    store,
    catalogView,
    cartView,
    promoForm,
  };
}

async function init() {
  const errorOutput = document.getElementById("error");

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

init();
