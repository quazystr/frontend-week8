import { cases, inspectProperty } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;

  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const expected = [
  "Собственное свойство",
  "Собственное свойство",
  "Прототип класса",
  "Прототип класса",
  "Прототип родителя",
  "Прототип родителя",
  "Object.prototype",
  "undefined",
  "Собственное свойство",
  "Прототип класса",
  "Object.prototype",
  "undefined",
];

const results = [];

for (const [index, item] of cases.entries()) {
  const [expression, object, key] = item;

  const actual = inspectProperty(object, key);

  check(
    actual.location === expected[index],
    `${expression}: правильное расположение`,
  );

  check(
    actual.own === (expected[index] === "Собственное свойство"),
    `${expression}: Object.hasOwn`,
  );

  results.push({
    expression,
    expected: expected[index],
    actual: actual.location,
    own: actual.own,
  });
}

// Проверка покрытия всех вариантов

const locations = [
  "Собственное свойство",
  "Прототип класса",
  "Прототип родителя",
  "Object.prototype",
  "undefined",
];

for (const location of locations) {
  const count = results.filter((item) => item.actual === location).length;

  check(count >= 2, `Минимум два примера: ${location}`);
}

console.table(results);

document.getElementById("test-result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
