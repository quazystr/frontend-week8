import { Point, createPoint } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

// Создание объектов для тестирования

const constructorPoints = [];
const factoryPoints = [];

for (let i = 0; i < 1000; i++) {
  constructorPoints.push(new Point(i, i + 1));
  factoryPoints.push(createPoint(i, i + 1));
}

// Подсчёт уникальных методов

const constructorMethods = new Set(
  constructorPoints.map((point) => point.distanceTo),
);

const factoryMethods = new Set(factoryPoints.map((point) => point.distanceTo));

// Проверка количества объектов и методов

check(constructorPoints.length === 1000, "Количество экземпляров конструктора");

check(factoryPoints.length === 1000, "Количество объектов фабрики");

check(constructorMethods.size === 1, "Общий метод конструктора");

check(factoryMethods.size === 1000, "Отдельные методы фабрики");

// Создание отдельных точек

const p1 = new Point(3, 4);
const p2 = new Point(6, 8);

const f1 = createPoint(3, 4);
const f2 = createPoint(6, 8);

// Проверка instanceof

check(p1 instanceof Point, "Экземпляр конструктора");
check(!(f1 instanceof Point), "Объект фабрики");

// Проверка ссылок на методы

check(p1.distanceTo === p2.distanceTo, "Общий метод в прототипе");

check(f1.distanceTo !== f2.distanceTo, "Разные методы фабрики");

// Проверка вычисления расстояния

check(p1.distanceTo(p2) === 5, "Расстояние: конструктор");
check(f1.distanceTo(f2) === 5, "Расстояние: фабрика");

check(p1.distanceTo(f2) === 5, "Совместимость объектов");
check(f1.distanceTo(p2) === 5, "Обратная совместимость");

// Вывод результата

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
