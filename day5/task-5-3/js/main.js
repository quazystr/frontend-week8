import { Cart } from "./cart.js";

const cart = new Cart();

const product = {
  id: "keyboard",
  priceKopecks: 299000,
  stock: 3,
};

const addButton = document.getElementById("add");
const attackButton = document.getElementById("attack");

const result = document.getElementById("result");
const attackResult = document.getElementById("attack-result");

const controller = new AbortController();
const options = { signal: controller.signal };

function render() {
  result.textContent = JSON.stringify(cart.getItems(), null, 2);
}

addButton.addEventListener(
  "click",
  () => {
    try {
      cart.add(product);

      render();
    } catch (error) {
      result.textContent =
        JSON.stringify(cart.getItems(), null, 2) +
        `\n\nОшибка: ${error.message}`;

      console.error(error);
    }
  },
  options,
);

attackButton.addEventListener(
  "click",
  () => {
    const testCart = new Cart();

    testCart.add(product);

    const before = JSON.stringify(testCart.getItems(), null, 2);

    // Попытка изменить внутренний массив

    testCart.getItems().push({
      id: "invalid",
      priceKopecks: -100,
      stock: 0,
      quantity: 1000,
    });

    // Попытка изменить внутреннюю позицию

    testCart.getItems()[0].quantity = 1000;

    const after = JSON.stringify(testCart.getItems(), null, 2);

    attackResult.textContent = [
      "До внешнего изменения:",
      before,
      "",
      "После внешнего изменения:",
      after,
      "",
      before === after ? "Состояние защищено" : "Обнаружена утечка состояния",
    ].join("\n");

    console.log("До:", before);
    console.log("После:", after);

    console.dir(testCart);
  },
  options,
);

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
