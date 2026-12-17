import { Task } from "../../../day2/task-2-3/js/task.js";

export const STORAGE_KEY = "week8-task-4-5";

export function saveTask(task, storage = localStorage) {
  if (!(task instanceof Task)) {
    throw new TypeError("Ожидается экземпляр Task");
  }

  storage.setItem(STORAGE_KEY, JSON.stringify(task));
}

export function loadRaw(storage = localStorage) {
  const saved = storage.getItem(STORAGE_KEY);

  if (saved === null) {
    throw new Error("Задача не найдена");
  }

  const raw = JSON.parse(saved);

  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new TypeError("В хранилище ожидался объект задачи");
  }

  return raw;
}

export function restoreTask(storage = localStorage) {
  return Task.fromJSON(loadRaw(storage));
}

// Демонстрация

const result = document.getElementById("result");

const saveButton = document.getElementById("save");
const loadButton = document.getElementById("load");
const restoreButton = document.getElementById("restore");
const corruptButton = document.getElementById("corrupt");

if (result && saveButton && loadButton && restoreButton && corruptButton) {
  const controller = new AbortController();
  const options = { signal: controller.signal };

  function show(label, object) {
    result.textContent = [
      label,
      "",
      JSON.stringify(object, null, 2),
      "",
      `instanceof Task: ${object instanceof Task}`,
      `typeof toJSON: ${typeof object.toJSON}`,
    ].join("\n");

    console.log(label, object);
  }

  function run(action) {
    try {
      action();
    } catch (error) {
      result.textContent = `${error.name}: ${error.message}`;

      console.error(error);
    }
  }

  saveButton.addEventListener(
    "click",
    () => {
      run(() => {
        const task = new Task({
          id: "1",
          title: "Изучить JSON",
          done: false,
        });

        saveTask(task);

        show("Исходный экземпляр", task);
      });
    },
    options,
  );

  loadButton.addEventListener(
    "click",
    () => {
      run(() => {
        const raw = loadRaw();

        show("Обычный объект после JSON.parse", raw);
      });
    },
    options,
  );

  restoreButton.addEventListener(
    "click",
    () => {
      run(() => {
        const task = restoreTask();

        show("Восстановленный экземпляр", task);
      });
    },
    options,
  );

  corruptButton.addEventListener(
    "click",
    () => {
      run(() => {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            id: "1",
            title: "",
            done: "false",
          }),
        );

        restoreTask();
      });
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
