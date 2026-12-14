const creationToken = Symbol("Product");

export class Product {
  #id;
  #title;
  #priceKopecks;
  #stock;

  constructor(token, { id, title, priceKopecks, stock } = {}) {
    if (token !== creationToken) {
      throw new TypeError("Используйте Product.fromJSON()");
    }

    this.#id = id;
    this.#title = title;
    this.#priceKopecks = priceKopecks;
    this.#stock = stock;

    Object.freeze(this);
  }

  static fromJSON(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new TypeError("Некорректный объект товара");
    }

    const { id, title, priceKopecks, stock } = raw;

    if (typeof id !== "string" || id.trim() === "") {
      throw new TypeError("Некорректный id");
    }

    if (typeof title !== "string" || title.trim() === "") {
      throw new TypeError("Некорректное название");
    }

    if (!Number.isSafeInteger(priceKopecks) || priceKopecks <= 0) {
      throw new RangeError("Некорректная цена");
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new RangeError("Некорректный остаток");
    }

    return new Product(creationToken, {
      id,
      title,
      priceKopecks,
      stock,
    });
  }

  get id() {
    return this.#id;
  }

  get title() {
    return this.#title;
  }

  get priceKopecks() {
    return this.#priceKopecks;
  }

  get stock() {
    return this.#stock;
  }
}
