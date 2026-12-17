function requireAmount(value) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError("Ожидается целое число копеек от нуля");
  }
  return value;
}

export class Discount {
  #code;

  constructor(code) {
    this.#code = code;
  }

  describe() {
    return "Промокод " + this.#code;
  }

  apply(totalKopecks) {
    throw new Error("Расчёт скидки не реализован");
  }
}

export class PercentDiscount extends Discount {
  #rate;

  constructor(code, rate) {
    super(code);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      throw new RangeError("Процент должен быть от 0 до 100");
    }
    this.#rate = rate;
  }

  apply(sum) {
    return sum - Math.round(sum * this.#rate / 100);
  }

  describe() {
    return super.describe() + ": минус " + this.#rate + "%";
  }
}

export class FixedDiscount extends Discount {
  #amount;

  constructor(code, amount) {
    super(code);
    this.#amount = requireAmount(amount);
  }

  apply(sum) {
    return Math.max(sum - this.#amount, 0);
  }

  describe() {
    return super.describe() + ": минус " + this.#amount / 100 + " ₽";
  }
}

export class ThresholdDiscount extends Discount {
  #minimum;
  #amount;

  constructor(code, minimum, amount) {
    super(code);
    this.#minimum = requireAmount(minimum);
    this.#amount = requireAmount(amount);
  }

  apply(sum, original = sum) {
    if (original < this.#minimum) return sum;
    return Math.max(0, sum - this.#amount);
  }

  describe() {
    return super.describe() + ": от " + this.#minimum / 100 +
      " ₽ — минус " + this.#amount / 100 + " ₽";
  }
}

export function calculateTotal(original, discounts) {
  let current = requireAmount(original);
  for (const discount of discounts) {
    current = discount.apply(current, original);
  }
  return current;
}

// Отдельный пример обращения к стрелочному полю через super.
class Label {
  text = () => "Скидка";
}

export class PromoLabel extends Label {
  readParent() {
    return super.text();
  }
}

const form = document.querySelector("form");
if (form) {
  const discounts = [
    new PercentDiscount("SALE15", 15),
    new FixedDiscount("MINUS100", 10000),
    new ThresholdDiscount("FROM3000", 300000, 30000),
  ];

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const report = document.querySelector("#report");
    try {
      const original = form.querySelector("input").valueAsNumber;
      const lines = discounts.map((item) => item.describe());
      lines.push("К оплате " + calculateTotal(original, discounts) + " коп.");
      report.textContent = lines.join("\n");
    } catch (error) {
      report.textContent = error.message;
    }
  });
}
