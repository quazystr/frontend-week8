import { Discount } from "./Discount.js";
import { ValidationError } from "../errors.js";

export class PercentDiscount extends Discount {
  #value;

  constructor(raw) {
    super(raw);

    if (!Number.isFinite(raw.value) || raw.value < 0 || raw.value > 100) {
      throw new ValidationError("Некорректный процент скидки", "value");
    }

    this.#value = raw.value;

    Object.freeze(this);
  }

  apply(total) {
    this.validateTotal(total);

    const discount = total.percent(this.#value);

    return total.subtract(discount);
  }
}
