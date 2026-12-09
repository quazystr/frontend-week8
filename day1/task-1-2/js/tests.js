import { animal, bird, penguin, getOwnAndInherited } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;

  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function arraysEqual(first, second) {
  return JSON.stringify(first) === JSON.stringify(second);
}

const penguinResult = getOwnAndInherited(penguin);
const birdResult = getOwnAndInherited(bird);
const animalResult = getOwnAndInherited(animal);

check(
  arraysEqual(penguinResult.own, ["name", "fly", "legs"]),
  "Собственные свойства penguin",
);

check(
  arraysEqual(penguinResult.inherited, ["hasWings", "isAlive", "eat"]),
  "Унаследованные свойства penguin",
);

check(
  arraysEqual(birdResult.own, ["hasWings", "fly"]),
  "Собственные свойства bird",
);

check(
  arraysEqual(birdResult.inherited, ["legs", "isAlive", "eat"]),
  "Унаследованные свойства bird",
);

check(
  arraysEqual(animalResult.own, ["legs", "isAlive", "eat"]),
  "Собственные свойства animal",
);

check(
  animalResult.inherited.length === 0,
  "У animal нет унаследованных перечисляемых свойств",
);

check(
  !penguinResult.inherited.includes("fly"),
  "Затенённый метод fly не дублируется",
);

check(
  !penguinResult.inherited.includes("legs"),
  "Затенённое свойство legs не дублируется",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
