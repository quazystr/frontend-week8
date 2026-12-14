import { Discount } from "./Discount.js";
import { Money } from "../models/Money.js";
import { ValidationError } from "../errors.js";

export class ThresholdDiscount extends Discount {
  #minimum;
  #amount;

  constructor(raw) {
    super(raw);

    if (!Number.isSafeInteger(raw.minKopecks) || raw.minKopecks <= 0) {
      throw new ValidationError("Некорректный порог скидки", "minKopecks");
    }

    if (!Number.isSafeInteger(raw.amountKopecks) || raw.amountKopecks <= 0) {
      throw new ValidationError("Некорректная сумма скидки", "amountKopecks");
    }

    this.#minimum = Money.fromKopecks(raw.minKopecks);
    this.#amount = Money.fromKopecks(raw.amountKopecks);

    Object.freeze(this);
  }

  apply(total) {
    this.validateTotal(total);

    if (total.kopecks < this.#minimum.kopecks) {
      return Money.fromKopecks(total.kopecks);
    }

    return total.subtract(this.#amount);
  }
}
