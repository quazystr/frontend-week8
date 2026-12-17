export class Discount {
  constructor(code) {
    this.code = code;
  }

  apply(totalKopecks) {
    throw new Error("Метод apply не реализован");
  }

  describe() {
    return `Промокод ${this.code}`;
  }
}

// Процентная скидка

export class PercentDiscount extends Discount {
  constructor(code, percent) {
    super(code);

    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new RangeError("Некорректный процент");
    }

    this.percent = percent;

    Object.freeze(this);
  }

  apply(totalKopecks) {
    const discount = Math.round((totalKopecks * this.percent) / 100);

    return Math.max(0, totalKopecks - discount);
  }

  describe() {
    return `${super.describe()}: минус ${this.percent}%`;
  }
}

// Фиксированная скидка

export class FixedDiscount extends Discount {
  constructor(code, amount) {
    super(code);

    if (!Number.isSafeInteger(amount) || amount < 0) {
      throw new RangeError("Некорректная скидка");
    }

    this.amount = amount;

    Object.freeze(this);
  }

  apply(totalKopecks) {
    return Math.max(0, totalKopecks - this.amount);
  }

  describe() {
    return `${super.describe()}: минус ${this.amount / 100} ₽`;
  }
}

// Скидка при достижении порога

export class ThresholdDiscount extends Discount {
  constructor(code, threshold, amount) {
    super(code);

    if (
      !Number.isSafeInteger(threshold) ||
      threshold < 0 ||
      !Number.isSafeInteger(amount) ||
      amount < 0
    ) {
      throw new RangeError("Некорректные параметры скидки");
    }

    this.threshold = threshold;
    this.amount = amount;

    Object.freeze(this);
  }

  apply(totalKopecks, originalTotal = totalKopecks) {
    if (originalTotal < this.threshold) {
      return totalKopecks;
    }

    return Math.max(0, totalKopecks - this.amount);
  }

  describe() {
    return (
      `${super.describe()}: от ${this.threshold / 100} ₽` +
      ` — минус ${this.amount / 100} ₽`
    );
  }
}

// Общий расчёт без проверки типов скидок

export function calculateTotal(totalKopecks, discounts) {
  if (!Number.isSafeInteger(totalKopecks) || totalKopecks < 0) {
    throw new RangeError("Некорректная сумма");
  }

  const originalTotal = totalKopecks;

  return discounts.reduce(
    (total, discount) => discount.apply(total, originalTotal),
    totalKopecks,
  );
}

// Почему стрелочное поле недоступно через super

class ArrowParent {
  method = () => "Родитель";
}

class ArrowChild extends ArrowParent {
  callParent() {
    return super.method();
  }
}

export function demonstrateArrowError() {
  return new ArrowChild().callParent();
}

try {
  demonstrateArrowError();
} catch (error) {
  console.log("Стрелочное поле через super:", error.name);
}

// Демонстрация скидок

const discounts = [
  new PercentDiscount("SALE15", 15),
  new FixedDiscount("FIX100", 10000),
  new ThresholdDiscount("BIG300", 300000, 30000),
];

const input = document.getElementById("total");
const button = document.getElementById("calculate");
const result = document.getElementById("result");

if (input && button && result) {
  button.addEventListener("click", () => {
    try {
      const total = Math.round(input.valueAsNumber * 100);
      const final = calculateTotal(total, discounts);

      result.textContent = [
        ...discounts.map((discount) => discount.describe()),
        "",
        `Начальная сумма: ${total / 100} ₽`,
        `Итоговая сумма: ${final / 100} ₽`,
        `Экономия: ${(total - final) / 100} ₽`,
      ].join("\n");
    } catch (error) {
      result.textContent = error.message;
    }
  });
}
