export function getPrototypeChain(value) {
  const chain = [];
  let current = Object.getPrototypeOf(value);

  while (current !== null) {
    chain.push(current);
    current = Object.getPrototypeOf(current);
  }

  chain.push(null);

  return chain;
}

export function last(array) {
  return array[array.length - 1];
}

const array = [1, 2, 3];
const fn = function () {};
const str = "text";

const examples = {
  Массив: array,
  Функция: fn,
  Строка: str,
};

const names = new Map([
  [Array.prototype, "Array.prototype"],
  [Function.prototype, "Function.prototype"],
  [String.prototype, "String.prototype"],
  [Object.prototype, "Object.prototype"],
  [null, "null"],
]);

for (const [name, value] of Object.entries(examples)) {
  const chain = getPrototypeChain(value);
  const result = chain.map((proto) => names.get(proto));

  console.log(name, result);

  const paragraph = document.createElement("p");

  paragraph.textContent = `${name}: ${result.join(" → ")}`;

  document.body.append(paragraph);
}

console.log("Последний элемент:", last(array));
console.log("Верхний регистр:", str.toUpperCase());
