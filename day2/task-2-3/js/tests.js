import { Task } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

function checkThrows(fn, ErrorType, message) {
  let correctError = false;

  try {
    fn();
  } catch (error) {
    correctError = error instanceof ErrorType;
  }

  check(correctError, message);
}

const data = {
  id: "1",
  title: "JavaScript",
  done: false,
};

const task = new Task(data);

// Проверка создания

check(task instanceof Task, "Экземпляр Task");
check(task.id === "1", "Идентификатор");
check(task.title === "JavaScript", "Название");
check(task.done === false, "Статус задачи");

// Сериализация и восстановление

const json = JSON.stringify(task);
const raw = JSON.parse(json);
const restored = Task.fromJSON(raw);

check(!(raw instanceof Task), "Обычный объект");
check(restored instanceof Task, "Восстановленный экземпляр");

check(
  JSON.stringify(restored.toJSON()) === JSON.stringify(data),
  "Данные сохранены",
);

// Расположение методов

check(Object.hasOwn(Task, "fromJSON"), "Статический метод");

check(Object.hasOwn(Task.prototype, "toJSON"), "Метод прототипа");

// Некорректные данные

checkThrows(() => Task.fromJSON(null), TypeError, "Некорректный объект");

checkThrows(() => Task.fromJSON({ ...data, id: "" }), TypeError, "Пустой id");

checkThrows(
  () => Task.fromJSON({ ...data, title: "" }),
  TypeError,
  "Пустое название",
);

checkThrows(
  () => Task.fromJSON({ ...data, title: 123 }),
  TypeError,
  "Некорректный тип названия",
);

checkThrows(
  () => Task.fromJSON({ ...data, done: "false" }),
  TypeError,
  "Некорректный статус",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
