import { Counter } from "./main.js";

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

const counter = new Counter(10, 2);

check(counter.increment() === 12, "Обычный вызов");

const fn = counter.increment;

checkThrows(fn, TypeError, "Потеря контекста");

// Проверка события

const button = document.createElement("button");

button.addEventListener("click", function () {
  check(this === button, "Контекст события");

  checkThrows(
    () => counter.increment.call(this),
    TypeError,
    "Неверный контекст события",
  );
});

button.click();

// Проверка таймера

await new Promise((resolve) => {
  setTimeout(function () {
    check(this === window, "Контекст таймера");

    checkThrows(
      () => counter.increment.call(this),
      TypeError,
      "Неверный контекст таймера",
    );

    resolve();
  }, 0);
});

check(counter.value === 12, "Состояние не изменилось");

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
