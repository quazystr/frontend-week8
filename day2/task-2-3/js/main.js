import { Task } from "./task.js";

export { Task };

// Демонстрация

const task = new Task({
  id: "1",
  title: "Изучить JavaScript",
  done: false,
});

const json = JSON.stringify(task);
const raw = JSON.parse(json);
const restored = Task.fromJSON(raw);

console.log("Исходный экземпляр:", task);
console.log("JSON:", json);
console.log("Обычный объект:", raw);
console.log("Восстановленный экземпляр:", restored);

console.log("task:", task instanceof Task);
console.log("raw:", raw instanceof Task);
console.log("restored:", restored instanceof Task);

const output = document.getElementById("demo");

if (output) {
  output.textContent = [
    "JSON: " + json,
    "Исходная задача instanceof Task: " + (task instanceof Task),
    "После JSON.parse instanceof Task: " + (raw instanceof Task),
    "После Task.fromJSON instanceof Task: " + (restored instanceof Task),
  ].join("\n");
}
