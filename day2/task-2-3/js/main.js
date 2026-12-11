import { Task } from "./task.js";

export { Task };

export class Task {
  #id;
  #title;
  #done;

  constructor(raw) {
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      throw new TypeError("Ожидается объект задачи");
    }

    const { id, title, done } = raw;

    if (typeof id !== "string" || !id.trim()) {
      throw new TypeError("Некорректный id");
    }

    if (typeof title !== "string" || !title.trim()) {
      throw new TypeError("Некорректное название");
    }

    if (typeof done !== "boolean") {
      throw new TypeError("done должен быть boolean");
    }

    this.#id = id;
    this.#title = title;
    this.#done = done;
  }

  get id() {
    return this.#id;
  }

  get title() {
    return this.#title;
  }

  get done() {
    return this.#done;
  }

  static fromJSON(raw) {
    return new Task(raw);
  }

  toJSON() {
    return {
      id: this.#id,
      title: this.#title,
      done: this.#done,
    };
  }
}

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
