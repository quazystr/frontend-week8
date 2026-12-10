import { ToggleView } from "./main.js";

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

const root = document.createElement("div");
const button = document.createElement("button");

root.append(button);

const view = new ToggleView();

// Начальное состояние

check(view.mounted === false, "Не подключён");
check(view.active === false, "Выключено");

// Некорректные входы

checkThrows(() => view.mount(null), TypeError, "Некорректный root");

checkThrows(
  () => view.mount(document.createElement("div")),
  TypeError,
  "Отсутствует кнопка",
);

check(!view.mounted, "Ошибки не изменили состояние");

// Подключение

check(view.mount(root) === true, "Первый mount");
check(view.mounted === true, "Подключён");

check(button.textContent === "Выключено", "Начальное отображение");

// Повторное подключение

check(view.mount(root) === false, "Повторный mount");

button.click();

check(view.active === true, "Один клик");

check(button.textContent === "Включено", "Отображение состояния");

// Уничтожение

view.destroy();

check(view.mounted === false, "Destroy");

button.click();

check(view.active === true, "Обработчик удалён");

// Повторное уничтожение

view.destroy();
button.click();

check(view.active === true, "Повторный destroy");

// Повторное подключение

check(view.mount(root) === true, "Новый mount");

button.click();

check(view.active === false, "Обработчик снова работает");

check(button.textContent === "Выключено", "Render после повторного mount");

// Подключение к другому элементу

view.destroy();

const newRoot = document.createElement("div");
const newButton = document.createElement("button");

newRoot.append(newButton);

check(view.mount(newRoot) === true, "Новый root");

button.click();

check(view.active === false, "Старая кнопка отключена");

newButton.click();

check(view.active === true, "Новая кнопка работает");

// Финальная очистка

view.destroy();
newButton.click();

check(view.active === true, "Финальная очистка");

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
