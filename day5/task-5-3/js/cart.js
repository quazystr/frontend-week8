export class Cart {
  #items = [];

  add(product) {
    if (!product || typeof product !== "object") {
      throw new TypeError("Ожидается объект товара");
    }

    const { id, priceKopecks, stock } = product;

    if (typeof id !== "string" || id.trim() === "") {
      throw new TypeError("Некорректный id");
    }

    if (!Number.isSafeInteger(priceKopecks) || priceKopecks <= 0) {
      throw new RangeError("Некорректная цена");
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new RangeError("Некорректный остаток");
    }

    const existing = this.#items.find((item) => item.id === id);

    if (
      existing &&
      (existing.priceKopecks !== priceKopecks || existing.stock !== stock)
    ) {
      throw new RangeError("Данные товара изменились");
    }

    const quantity = existing ? existing.quantity + 1 : 1;

    if (quantity > 99 || quantity > stock) {
      throw new RangeError("Превышено допустимое количество");
    }

    if (existing) {
      existing.quantity = quantity;
    } else {
      this.#items.push({
        id,
        priceKopecks,
        stock,
        quantity,
      });
    }
  }

  getItems() {
    return this.#items.map((item) => ({ ...item }));
  }
}
