import { Task } from "../../../day2/task-2-3/js/task.js";

import { STORAGE_KEY, saveTask, loadRaw, restoreTask } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function checkThrows(fn, message) {
  let thrown = false;

  try {
    fn();
  } catch (error) {
    thrown = error instanceof Error && error.message.length > 0;
  }

  check(thrown, message);
}

const previous = localStorage.getItem(STORAGE_KEY);

try {
  const data = {
    id: "1",
    title: "Изучить JSON",
    done: false,
  };

  const task = new Task(data);

  // Исходный экземпляр

  check(task instanceof Task, "Экземпляр Task");

  check(typeof task.toJSON === "function", "Метод toJSON существует");

  // Сохранение

  saveTask(task);

  const saved = localStorage.getItem(STORAGE_KEY);

  check(typeof saved === "string", "Сохранена строка");

  // Чтение

  const raw = loadRaw();

  check(!(raw instanceof Task), "Потеря instanceof");

  check(Object.getPrototypeOf(raw) === Object.prototype, "Обычный прототип");

  check(typeof raw.toJSON === "undefined", "Метод отсутствует");

  check(raw.id === data.id, "Сохранён id");

  check(raw.title === data.title, "Сохранён title");

  check(raw.done === data.done, "Сохранён done");

  // Восстановление

  const restored = restoreTask();

  check(restored instanceof Task, "Восстановлен экземпляр");

  check(typeof restored.toJSON === "function", "Метод восстановлен");

  check(
    JSON.stringify(restored.toJSON()) === JSON.stringify(task.toJSON()),
    "Данные совпадают",
  );

  check(restored !== task, "Создан новый экземпляр");

  // Пять испорченных входов

  const invalidCases = [
    null,
    {},
    { ...data, id: "" },
    { ...data, title: "" },
    { ...data, done: "false" },
  ];

  for (const invalid of invalidCases) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invalid));

    checkThrows(
      () => restoreTask(),
      `Некорректные данные: ${JSON.stringify(invalid)}`,
    );
  }

  // Допустимый JSON, который нельзя показать как объект задачи

  for (const value of [null, [], "текст", 42, false]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

    let rejected = false;

    try {
      loadRaw();
    } catch (error) {
      rejected = error instanceof TypeError;
    }

    check(rejected, `loadRaw отклоняет ${JSON.stringify(value)}`);
  }

  // Повреждённый JSON

  localStorage.setItem(STORAGE_KEY, "{broken");

  let syntaxError = false;

  try {
    restoreTask();
  } catch (error) {
    syntaxError = error instanceof SyntaxError;
  }

  check(syntaxError, "Повреждённый JSON");
} finally {
  // Восстанавливаем прежнее содержимое хранилища

  if (previous === null) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, previous);
  }
}

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
