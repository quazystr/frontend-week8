import { getPrototypeChain, last } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

check(getPrototypeChain([])[0] === Array.prototype, "Прототип массива");

check(
  getPrototypeChain(function () {})[0] === Function.prototype,
  "Прототип функции",
);

check(getPrototypeChain("text")[0] === String.prototype, "Прототип строки");

check(getPrototypeChain([])[1] === Object.prototype, "Следующее звено цепочки");

check(getPrototypeChain([])[2] === null, "Конец цепочки");

check(last([1, 2, 3]) === 3, "Последний элемент");
check(last([10]) === 10, "Один элемент");
check(last([]) === undefined, "Пустой массив");

check(
  !Object.hasOwn(Array.prototype, "last"),
  "Встроенный прототип не изменён",
);

check("text".toUpperCase() === "TEXT", "Метод строки");

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
