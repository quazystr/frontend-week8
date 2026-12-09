import { Duration } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function checkThrows(fn, ErrorType, message) {
  let correctError = false;

  try {
    fn();
  } catch (error) {
    correctError = error instanceof ErrorType;
  }

  check(correctError, message);
}

// Корректные значения

check(new Duration(1).minutes === 1, "Минимум");
check(new Duration(90).minutes === 90, "Максимум");

// Форматирование

check(new Duration(1).formatted === "01:00", "Формат 1");
check(new Duration(25).formatted === "25:00", "Формат 25");
check(new Duration(90).formatted === "90:00", "Формат 90");

// Некорректные значения конструктора

checkThrows(() => new Duration(0), RangeError, "Ноль");
checkThrows(() => new Duration(91), RangeError, "Больше 90");
checkThrows(() => new Duration(1.5), RangeError, "Дробное число");
checkThrows(() => new Duration("10"), TypeError, "Строка");
checkThrows(() => new Duration(NaN), TypeError, "NaN");

// Проверка сеттера

const duration = new Duration(25);

duration.minutes = 40;

check(duration.minutes === 40, "Изменение длительности");
check(duration.formatted === "40:00", "Обновление формата");

checkThrows(
  () => {
    duration.minutes = 91;
  },
  RangeError,
  "Некорректный диапазон",
);

checkThrows(
  () => {
    duration.minutes = "10";
  },
  TypeError,
  "Некорректный тип",
);

check(duration.minutes === 40, "Сохранение состояния после ошибок");

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
