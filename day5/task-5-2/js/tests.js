import { Money } from "./money.js";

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

const a = Money.fromRubles(100);
const b = Money.fromRubles(50);

const price = Money.fromRubles(29.9);

// Создание

check(Money.fromKopecks(2990).kopecks === 2990, "Создание из копеек");

check(Money.fromRubles(4.35).kopecks === 435, "Округление рублей");

// Арифметические операции

check(a.add(b).kopecks === 15000, "Сложение");

check(a.subtract(b).kopecks === 5000, "Вычитание");

check(b.subtract(a).kopecks === 0, "Защита от минуса");

check(price.multiply(3).kopecks === 8970, "Умножение");

check(price.multiply(0).kopecks === 0, "Умножение на ноль");

check(
  Money.fromKopecks(8970).percent(15).kopecks === 1346,
  "Округление процентов",
);

check(a.percent(0).kopecks === 0, "Ноль процентов");

check(a.percent(100).kopecks === 10000, "Сто процентов");

// Сравнение

check(a.equals(Money.fromRubles(100)), "Одинаковые суммы");

check(!a.equals(b), "Разные суммы");

check(!a.equals(10000), "Сравнение с числом");

// Форматирование

const formatted = Money.fromRubles(1234.56).format();

const normalized = formatted.replace(/[\u00A0\u202F]/g, " ");

check(normalized === "1 234,56 ₽", "Форматирование валюты");

check(/[\u00A0\u202F]/.test(formatted), "Неразрывные пробелы");

// Неизменяемость

const results = [a.add(b), a.subtract(b), a.multiply(3), a.percent(15)];

check(a.kopecks === 10000, "Исходный a не изменился");

check(b.kopecks === 5000, "Исходный b не изменился");

check(
  results.every((result) => result instanceof Money && result !== a),
  "Операции возвращают новые экземпляры",
);

// Некорректные данные

checkThrows(() => Money.fromKopecks(-100), RangeError, "Отрицательные копейки");

checkThrows(() => Money.fromKopecks(1.5), RangeError, "Дробные копейки");

checkThrows(
  () => Money.fromKopecks(Number.MAX_SAFE_INTEGER + 1),
  RangeError,
  "Небезопасное целое число",
);

checkThrows(() => Money.fromRubles(-1), RangeError, "Отрицательные рубли");

checkThrows(() => Money.fromRubles(NaN), RangeError, "NaN");

checkThrows(() => Money.fromRubles("100"), RangeError, "Строка вместо числа");

checkThrows(() => a.multiply(-1), RangeError, "Отрицательное количество");

checkThrows(() => a.multiply(1.5), RangeError, "Дробное количество");

checkThrows(() => a.percent(101), RangeError, "Процент больше 100");

checkThrows(() => a.percent(-1), RangeError, "Отрицательный процент");

checkThrows(() => a.add(100), TypeError, "Некорректное сложение");

checkThrows(() => a.subtract(100), TypeError, "Некорректное вычитание");

checkThrows(
  () => Money.fromKopecks(Number.MAX_SAFE_INTEGER).add(Money.fromKopecks(1)),
  RangeError,
  "Переполнение",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
