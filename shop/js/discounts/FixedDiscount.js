import { Discount } from "./Discount.js";
import { Money } from "../models/Money.js";
import { ValidationError } from "../errors.js";

export class FixedDiscount extends Discount {
  #amount;

  constructor(raw) {
    super(raw);

    if (!Number.isSafeInteger(raw.amountKopecks) || raw.amountKopecks <= 0) {
      throw new ValidationError("Некорректная сумма скидки", "amountKopecks");
    }

    this.#amount = Money.fromKopecks(raw.amountKopecks);

    Object.freeze(this);
  }

  apply(total) {
    this.validateTotal(total);

    return total.subtract(this.#amount);
  }
}
