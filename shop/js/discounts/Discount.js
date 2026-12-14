import { Money } from "../models/Money.js";
import { ValidationError } from "../errors.js";

export class Discount {
  #code;

  constructor({ code }) {
    if (typeof code !== "string" || code.trim() === "") {
      throw new ValidationError("Некорректный промокод", "code");
    }

    this.#code = code;
  }

  get code() {
    return this.#code;
  }

  validateTotal(total) {
    if (!(total instanceof Money)) {
      throw new ValidationError("Ожидается экземпляр Money", "total");
    }
  }

  apply(total) {
    throw new Error("Метод apply() должен быть переопределён");
  }
}
