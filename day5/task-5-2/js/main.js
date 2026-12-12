import { Money } from "./money.js";

// Демонстрация ошибок дробных чисел

console.log("0.1 + 0.2:", 0.1 + 0.2);
console.log("29.9 * 3:", 29.9 * 3);

console.log("Math.floor(4.35 * 100):", Math.floor(4.35 * 100));

// Работа с интерфейсом

const priceInput = document.getElementById("price");
const quantityInput = document.getElementById("quantity");
const percentInput = document.getElementById("percent");

const button = document.getElementById("calculate");
const result = document.getElementById("result");

const controller = new AbortController();
const options = { signal: controller.signal };

function calculate() {
  try {
    const price = Money.fromRubles(priceInput.valueAsNumber);

    const quantity = quantityInput.valueAsNumber;
    const percent = percentInput.valueAsNumber;

    const total = price.multiply(quantity);
    const discount = total.percent(percent);
    const final = total.subtract(discount);

    result.textContent = [
      `Цена товара: ${price.format()}`,
      `Количество: ${quantity}`,
      `Сумма: ${total.format()}`,
      `Скидка: ${discount.format()}`,
      `Итого: ${final.format()}`,
      "",
      `Исходная цена: ${price.format()}`,
    ].join("\n");

    console.dir(price);
    console.dir(total);
    console.dir(discount);
    console.dir(final);
  } catch (error) {
    result.textContent = error.message;

    console.error(error);
  }
}

button.addEventListener("click", calculate, options);

window.addEventListener(
  "pagehide",
  (event) => {
    if (!event.persisted) {
      controller.abort();
    }
  },
  options,
);

calculate();
