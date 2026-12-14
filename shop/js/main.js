import { Product } from "./models/Product.js";
import { Money } from "./models/Money.js";
import { Cart } from "./models/Cart.js";

const catalogElement = document.getElementById("catalog");
const resultElement = document.getElementById("result");

async function init() {
  try {
    const response = await fetch("./data/products.json");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw = await response.json();

    const products = raw.map((item) => Product.fromJSON(item));

    // Отображение каталога

    for (const product of products) {
      const item = document.createElement("li");

      const price = Money.fromKopecks(product.priceKopecks);

      item.textContent =
        `${product.title} — ${price.format()}` + ` — остаток: ${product.stock}`;

      catalogElement.append(item);
    }

    // Проверка совместимости моделей

    const cart = new Cart();

    const cable = products.find((product) => product.id === "cable");

    cart.add(cable);
    cart.add(cable);
    cart.add(cable);

    const items = cart.getItems();

    const total = items.reduce((sum, item) => {
      const price = Money.fromKopecks(item.priceKopecks);

      return sum.add(price.multiply(item.quantity));
    }, Money.fromKopecks(0));

    resultElement.textContent = [
      `Product: ${cable instanceof Product}`,
      `Cart: ${cart instanceof Cart}`,
      `Money: ${total instanceof Money}`,
      "",
      `Товар: ${cable.title}`,
      `Количество: ${items[0].quantity}`,
      `Позиций: ${items.length}`,
      `Итого в копейках: ${total.kopecks}`,
      `Итого: ${total.format()}`,
    ].join("\n");

    console.dir(products);
    console.dir(cart);
    console.dir(total);
  } catch (error) {
    resultElement.textContent = error.message;

    console.error(error);
  }
}

init();
