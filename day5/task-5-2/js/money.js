export class Money {
  #kopecks;

  constructor(kopecks) {
    if (!Number.isSafeInteger(kopecks) || kopecks < 0) {
      throw new RangeError("Некорректная сумма");
    }

    this.#kopecks = kopecks;
  }

  static fromKopecks(value) {
    return new Money(value);
  }

  static fromRubles(value) {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError("Некорректная сумма в рублях");
    }

    return new Money(Math.round(value * 100));
  }

  get kopecks() {
    return this.#kopecks;
  }

  add(other) {
    if (!(other instanceof Money)) {
      throw new TypeError("Ожидается экземпляр Money");
    }

    return new Money(this.#kopecks + other.#kopecks);
  }

  subtract(other) {
    if (!(other instanceof Money)) {
      throw new TypeError("Ожидается экземпляр Money");
    }

    return new Money(Math.max(0, this.#kopecks - other.#kopecks));
  }

  multiply(quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      throw new RangeError("Некорректное количество");
    }

    return new Money(this.#kopecks * quantity);
  }

  percent(p) {
    if (!Number.isFinite(p) || p < 0 || p > 100) {
      throw new RangeError("Некорректный процент");
    }

    return new Money(Math.round((this.#kopecks * p) / 100));
  }

  equals(other) {
    return other instanceof Money && this.#kopecks === other.#kopecks;
  }

  format() {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency: "RUB",
    }).format(this.#kopecks / 100);
  }
}
