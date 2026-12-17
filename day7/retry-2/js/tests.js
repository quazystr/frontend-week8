import { readTask } from "./main.js";
import { Task } from "../../../day2/task-2-3/js/task.js";

let total = 0;
let passed = 0;

function check(ok, label) {
  total++;
  if (ok) passed++;
  console.assert(ok, label);
  const row = document.createElement("li");
  row.textContent = (ok ? "✓ " : "Ошибка — ") + label;
  document.querySelector("ol").append(row);
}

const key = "week8.retry2.test";
const previous = localStorage.getItem(key);

function rejected(Type) {
  try {
    readTask(key);
    return false;
  } catch (error) {
    return error instanceof Type;
  }
}

try {
  localStorage.removeItem(key);
  check(rejected(Error), "Отсутствующая запись");
  const task = new Task({ id: "1", title: "Пример", done: true });
  localStorage.setItem(key, JSON.stringify(task));
  const { data, restored } = readTask(key);
  check(!(data instanceof Task) && typeof data.toJSON === "undefined", "Обычный объект");
  check(restored instanceof Task && typeof restored.toJSON === "function", "Метод восстановлен");
  check(restored !== task && JSON.stringify(restored) === JSON.stringify(task), "Данные совпадают");

  for (const bad of [null, [], { ...data, id: "" }, { ...data, title: " " }, { ...data, done: 1 }]) {
    localStorage.setItem(key, JSON.stringify(bad));
    check(rejected(TypeError), "Отклонено " + JSON.stringify(bad));
  }
  localStorage.setItem(key, "{");
  check(rejected(SyntaxError), "Нарушен синтаксис JSON");
} finally {
  if (previous === null) localStorage.removeItem(key);
  else localStorage.setItem(key, previous);
}

document.querySelector("#result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
