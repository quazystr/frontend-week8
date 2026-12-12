import { Cart } from "../../task-5-3/js/cart.js";

const catalog = new Map([
  ["keyboard", { priceKopecks: 299000, stock: 3 }],
  ["mouse", { priceKopecks: 150000, stock: 5 }],
  ["monitor", { priceKopecks: 1000000, stock: 0 }],
]);

let cart = new Cart();

const rawInput = document.getElementById("raw");
const result = document.getElementById("result");
const problemsOutput = document.getElementById("problems");

const restoreButton = document.getElementById("restore");
const saveButton = document.getElementById("save");

const controller = new AbortController();
const options = { signal: controller.signal };

// Намеренно повреждённые данные

rawInput.value = JSON.stringify(
  {
    version: 1,

    items: [
      { productId: "keyboard", quantity: 5 },
      { productId: "mouse", quantity: 2 },
      { productId: "monitor", quantity: 1 },
      { productId: "unknown", quantity: 1 },
    ],

    promoCode: "SALE15",
  },
  null,
  2,
);

function render(problems = []) {
  result.textContent = [
    `instanceof Cart: ${cart instanceof Cart}`,
    `Промокод: ${cart.promoCode}`,
    "",
    JSON.stringify(cart.getItems(), null, 2),
  ].join("\n");

  problemsOutput.textContent = problems.length
    ? problems.join("\n")
    : "Проблем не обнаружено";
}

function restore() {
  try {
    const raw = JSON.parse(rawInput.value);

    const restored = Cart.fromJSON(raw, catalog);

    cart = restored.cart;

    render(restored.problems);

    console.dir(cart);
    console.log("Проблемы:", restored.problems);
  } catch (error) {
    cart = new Cart();

    render(["Некорректный JSON"]);

    console.error(error);
  }
}

function save() {
  rawInput.value = JSON.stringify(cart, null, 2);

  console.log("Сериализация:", rawInput.value);
}

restoreButton.addEventListener("click", restore, options);

saveButton.addEventListener("click", save, options);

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
