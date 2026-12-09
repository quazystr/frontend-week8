// Функция-конструктор

export function Point(x, y) {
  this.x = x;
  this.y = y;
}

Point.prototype.distanceTo = function (other) {
  const dx = other.x - this.x;
  const dy = other.y - this.y;

  return Math.sqrt(dx ** 2 + dy ** 2);
};

// Фабрика с замыканием

export function createPoint(x, y) {
  return {
    get x() {
      return x;
    },

    get y() {
      return y;
    },

    distanceTo(other) {
      const dx = other.x - x;
      const dy = other.y - y;

      return Math.sqrt(dx ** 2 + dy ** 2);
    },
  };
}

// Создание объектов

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

console.log("Конструктор:", constructorMethods.size);
console.log("Фабрика:", factoryMethods.size);

// Проверка прогнозов

const p1 = new Point(3, 4);
const p2 = new Point(6, 8);

const f1 = createPoint(3, 4);
const f2 = createPoint(6, 8);

console.log("1:", p1.distanceTo === p2.distanceTo);
console.log("2:", f1.distanceTo === f2.distanceTo);
console.log("3:", p1 instanceof Point);
console.log("4:", f1 instanceof Point);
console.log("5:", Object.hasOwn(p1, "distanceTo"));
console.log("6:", Object.hasOwn(f1, "distanceTo"));
console.log("7:", p1.distanceTo(f2));
console.log("8:", f1.distanceTo(p2));
