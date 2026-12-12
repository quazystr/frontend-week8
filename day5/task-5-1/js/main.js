import { Task } from "../../../day2/task-2-3/js/task.js";

import { ValidationError } from "../../../day4/task-4-1/js/main.js";

import { PercentDiscount } from "../../../day4/task-4-2/js/main.js";

import { Store } from "../../../day4/task-4-3/js/main.js";

// Используем существующие классы

const task = new Task({
  id: "1",
  title: "Изучить прототипы",
  done: false,
});

const error = new ValidationError("email", "Некорректное значение");

const discount = new PercentDiscount("SALE15", 15);

const store = new Store();

// Выражения для проверки

export const cases = [
  ["Task.fromJSON", Task, "fromJSON"],
  ["error.field", error, "field"],
  ["task.toJSON", task, "toJSON"],
  ["discount.describe", discount, "describe"],
  ["error.toString", error, "toString"],
  ["store.addEventListener", store, "addEventListener"],
  ["task.toString", task, "toString"],
  ["task.missingProperty", task, "missingProperty"],
  ["error.message", error, "message"],
  ["store.getSnapshot", store, "getSnapshot"],
  ["task.hasOwnProperty", task, "hasOwnProperty"],
  ["discount.unknownMethod", discount, "unknownMethod"],
];

// Поиск свойства

export function locateProperty(object, key) {
  if (Object.hasOwn(object, key)) {
    return "Собственное свойство";
  }

  const directPrototype = Object.getPrototypeOf(object);

  let prototype = directPrototype;

  while (prototype !== null) {
    if (Object.hasOwn(prototype, key)) {
      if (prototype === Object.prototype) {
        return "Object.prototype";
      }

      if (prototype === directPrototype) {
        return "Прототип класса";
      }

      return "Прототип родителя";
    }

    prototype = Object.getPrototypeOf(prototype);
  }

  return "undefined";
}

// Проверка свойства

export function inspectProperty(object, key) {
  return {
    own: Object.hasOwn(object, key),
    location: locateProperty(object, key),
    type: typeof object[key],
  };
}

// Демонстрация

const button = document.getElementById("inspect");
const report = document.getElementById("report");
const stackReport = document.getElementById("stack-report");

if (button && report && stackReport) {
  const controller = new AbortController();
  const options = { signal: controller.signal };

  button.addEventListener(
    "click",
    () => {
      report.replaceChildren();

      const results = [];

      for (const [expression, object, key] of cases) {
        const info = inspectProperty(object, key);

        results.push({
          expression,
          ...info,
        });

        console.group(expression);

        console.log("Object.hasOwn:", info.own);
        console.log("Расположение:", info.location);
        console.log("Тип:", info.type);

        console.dir(object);

        console.groupEnd();

        const row = document.createElement("tr");

        const values = [expression, info.own, info.location, info.type];

        for (const value of values) {
          const cell = document.createElement("td");

          cell.textContent = String(value);

          row.append(cell);
        }

        report.append(row);
      }

      console.table(results);

      // Отдельная проверка error.stack

      const stack = inspectProperty(error, "stack");

      stackReport.textContent = [
        `Object.hasOwn: ${stack.own}`,
        `Расположение: ${stack.location}`,
        `Тип: ${stack.type}`,
      ].join("\n");

      console.log("Проверка error.stack:", stack);

      console.dir(error);
    },
    options,
  );

  window.addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) {
        controller.abort();
      }
    },
    options,
  );
}
