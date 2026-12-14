import { PercentDiscount } from "./PercentDiscount.js";
import { FixedDiscount } from "./FixedDiscount.js";
import { ThresholdDiscount } from "./ThresholdDiscount.js";
import { ValidationError } from "../errors.js";

const discountTypes = {
  percent: PercentDiscount,
  fixed: FixedDiscount,
  threshold: ThresholdDiscount,
};

export function createDiscount(raw) {
  if (
    !raw ||
    typeof raw !== "object" ||
    !Object.hasOwn(discountTypes, raw.type)
  ) {
    throw new ValidationError("Неизвестный тип скидки", "type");
  }

  const DiscountClass = discountTypes[raw.type];

  return new DiscountClass(raw);
}
