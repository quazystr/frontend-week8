import { CartStore } from "./store/CartStore.js";

import { promos } from "./discounts/promos.js";
import { createDiscount } from "./discounts/createDiscount.js";

import { CatalogView } from "./components/CatalogView.js";
import { CartView } from "./components/CartView.js";
import { PromoForm } from "./components/PromoForm.js";

import { fetchProducts } from "./api.js";
import { readCart, writeCart } from "./storage.js";
import { debounce } from "./debounce.js";

import { NetworkError, StorageError } from "./errors.js";

const store = new CartStore();

const catalogView = new CatalogView(store);
const cartView = new CartView(store);
const promoForm = new PromoForm(store);

const retryButton = document.getElementById("retry");
const errorOutput = document.getElementById("error");

const storageError = document.getElementById("storage-error");

const problemsSection = document.getElementById("restore-problems");

const problemsList = document.getElementById("problems");

let persistenceEnabled = false;
let lastSavedState = null;

catalogView.mount(document.getElementById("catalog"));

cartView.mount(document.getElementById("cart"));

promoForm.mount(document.getElementById("promo"));

function showProblems(problems) {
  problemsList.replaceChildren();

  for (const problem of problems) {
    const li = document.createElement("li");

    li.textContent = problem;

    problemsList.append(li);
  }

  problemsSection.hidden = problems.length === 0;
}

function handleStorageError(error) {
  if (error instanceof StorageError) {
    storageError.textContent = error.message;
  } else {
    storageError.textContent = "Неожиданная ошибка сохранения";
  }

  console.error(error);
}

const save = debounce((raw) => {
  try {
    writeCart(raw);

    storageError.textContent = "";

    console.count("cart saved");
  } catch (error) {
    handleStorageError(error);
  }
}, 300);

function sameCart(a, b) {
  return (
    a !== null &&
    b !== null &&
    a.promoCode === b.promoCode &&
    a.items.length === b.items.length &&
    a.items.every(
      (item, index) =>
        item.productId === b.items[index].productId &&
        item.quantity === b.items[index].quantity,
    )
  );
}

store.addEventListener("statechange", () => {
  const { catalog } = store.snapshot;

  retryButton.hidden = catalog.status !== "error";

  if (!persistenceEnabled || catalog.status !== "ready") {
    return;
  }

  const raw = store.getSavedCart();

  if (sameCart(raw, lastSavedState)) {
    return;
  }

  lastSavedState = raw;

  save(raw);
});

async function init() {
  const status = store.snapshot.catalog.status;

  if (status === "loading" || status === "ready") {
    return;
  }

  persistenceEnabled = false;

  errorOutput.textContent = "";
  storageError.textContent = "";

  showProblems([]);

  store.setLoading();

  let catalogProblems;

  try {
    const products = await fetchProducts();

    const discounts = promos.map(createDiscount);

    catalogProblems = store.setCatalog(products, discounts);
  } catch (error) {
    if (error instanceof NetworkError) {
      store.setCatalogError(error.message);
    } else {
      store.setCatalogError("Не удалось подготовить каталог");

      errorOutput.textContent = error.message;
    }

    console.error(error);

    return;
  }

  // Каталог уже находится в состоянии ready.

  try {
    const raw = readCart();

    if (raw !== undefined) {
      const problems = store.restore(raw);

      showProblems([...catalogProblems, ...problems]);
    } else {
      showProblems(catalogProblems);
    }
  } catch (error) {
    handleStorageError(error);
  }

  // Только после восстановления разрешаем сохранение.

  lastSavedState = store.getSavedCart();

  persistenceEnabled = true;
}

retryButton.addEventListener("click", init);

window.addEventListener("pagehide", () => {
  save.flush();
});

const params = new URLSearchParams(window.location.search);

if (params.has("debug")) {
  window.shopDebug = {
    store,
    catalogView,
    cartView,
    promoForm,
    save,
  };
}

init();
