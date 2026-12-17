import { Task } from "../../../day2/task-2-3/js/task.js";

export function readTask(key) {
  const text = localStorage.getItem(key);
  if (text === null) throw new Error("Сначала сохраните задачу");

  const data = JSON.parse(text);
  const restored = Task.fromJSON(data);
  return { data, restored };
}

const report = document.querySelector("#report");

if (report) {
  const key = "week8.retry2.task";

  document.querySelector("#save").addEventListener("click", () => {
    try {
      const task = new Task({ id: "7", title: "Повторить классы", done: false });
      localStorage.setItem(key, JSON.stringify(task));
      report.textContent = "Сохранено. instanceof Task = " + (task instanceof Task);
    } catch (error) {
      report.textContent = error.message;
    }
  });

  document.querySelector("#read").addEventListener("click", () => {
    try {
      const { data, restored } = readTask(key);
      report.textContent = [
        restored.title,
        "После JSON.parse",
        "instanceof Task = " + (data instanceof Task),
        "typeof toJSON = " + typeof data.toJSON,
        "После Task.fromJSON",
        "instanceof Task = " + (restored instanceof Task),
        "typeof toJSON = " + typeof restored.toJSON,
      ].join("\n");
    } catch (error) {
      report.textContent = error instanceof SyntaxError
        ? "Запись содержит повреждённый JSON"
        : error.message;
    }
  });
}
