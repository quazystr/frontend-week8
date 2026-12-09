import { Point, createWithNew } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const p1 = new Point(3, 4);
const p2 = createWithNew(Point, 6, 8);

check(p1 instanceof Point, "Обычный new");
check(p2 instanceof Point, "Собственный new");

check(p2.x === 6 && p2.y === 8, "Координаты точки");

check(Object.getPrototypeOf(p2) === Point.prototype, "Правильный прототип");

check(p1.distanceTo(p2) === 5, "Расстояние между точками");

check(p2.distanceTo(p1) === 5, "Метод работает с собственным new");

check(p1.distanceTo === p2.distanceTo, "Общий метод в прототипе");

function ReturnObject() {
  this.x = 10;
  return { x: 50 };
}

function ReturnPrimitive() {
  this.x = 10;
  return 50;
}

function ReturnNull() {
  this.x = 10;
  return null;
}

check(
  createWithNew(ReturnObject).x === new ReturnObject().x,
  "Возврат объекта из конструктора",
);

check(
  createWithNew(ReturnPrimitive).x === new ReturnPrimitive().x,
  "Возврат примитива из конструктора",
);

check(
  createWithNew(ReturnNull).x === new ReturnNull().x,
  "Возврат null из конструктора",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
