export function Point(x, y) {
  this.x = x;
  this.y = y;
}

Point.prototype.distanceTo = function (other) {
  const dx = other.x - this.x;
  const dy = other.y - this.y;

  return Math.sqrt(dx ** 2 + dy ** 2);
};

export function createWithNew(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype);

  const result = Constructor.apply(obj, args);

  if (
    result !== null &&
    (typeof result === "object" || typeof result === "function")
  ) {
    return result;
  }

  return obj;
}

const point1 = new Point(3, 4);
const point2 = createWithNew(Point, 6, 8);

const fakePoint = {
  x: 3,
  y: 4,
};
