import { Product } from "./models/Product.js";
import { NetworkError } from "./errors.js";

export async function fetchProducts(fetcher = globalThis.fetch) {
  let status = null;

  try {
    const response = await fetcher("./data/products.json");

    status = response.status;

    if (!response.ok) {
      throw new Error(`HTTP ${status}`);
    }

    const raw = await response.json();

    if (!Array.isArray(raw)) {
      throw new TypeError("Ожидается массив товаров");
    }

    return raw.map((item) => Product.fromJSON(item));
  } catch (error) {
    throw new NetworkError("Не удалось загрузить каталог", status, {
      cause: error,
    });
  }
}
