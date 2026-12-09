export class Duration {
  #ms;

  constructor(minutes) {
    this.minutes = minutes;
  }

  get minutes() {
    return this.#ms / 60000;
  }

  set minutes(value) {
    if (typeof value !== "number" || Number.isNaN(value)) {
      throw new TypeError("Длительность должна быть числом");
    }

    if (!Number.isInteger(value) || value < 1 || value > 90) {
      throw new RangeError("Допустимы целые числа от 1 до 90");
    }

    this.#ms = value * 60000;
  }

  get formatted() {
    const totalSeconds = this.#ms / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
}

const duration = new Duration(25);

console.log("Минуты:", duration.minutes);
console.log("Формат:", duration.formatted);

duration.minutes = 40;

console.log("Новое значение:", duration.formatted);

try {
  duration.minutes = 91;
} catch (error) {
  console.log(error.name, error.message);
}

console.log("После ошибки:", duration.formatted);
