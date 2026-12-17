import { FormWatcher } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const form = document.createElement("form");
const input = document.createElement("input");
const output = document.createElement("pre");

form.append(input);

const watcher = new FormWatcher(form, output);

function emit(type, target = form) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  });

  target.dispatchEvent(event);

  return event;
}

// Начальное состояние

check(watcher.counts.input === 0, "Ввод");
check(watcher.counts.submit === 0, "Отправка");
check(watcher.counts.reset === 0, "Сброс");

// События

emit("input", input);
emit("input", input);

check(watcher.counts.input === 2, "Два события input");

const submitEvent = emit("submit");

check(watcher.counts.submit === 1, "Событие submit");

check(submitEvent.defaultPrevented, "Стандартная отправка отменена");

emit("reset");

check(watcher.counts.reset === 1, "Событие reset");

// Проверка отображения

check(
  output.textContent === "Ввод: 2\nОтправка: 1\nСброс: 1",
  "Отображение счётчиков",
);

// Расположение метода

check(!Object.hasOwn(watcher, "handleEvent"), "Метод не собственный");

check(
  Object.hasOwn(FormWatcher.prototype, "handleEvent"),
  "Метод находится в прототипе",
);

// Проверка destroy

watcher.destroy();

emit("input", input);
const destroyedSubmit = emit("submit");
emit("reset");

check(watcher.counts.input === 2, "Input удалён");
check(watcher.counts.submit === 1, "Submit удалён");
check(watcher.counts.reset === 1, "Reset удалён");

check(!destroyedSubmit.defaultPrevented, "Отправка больше не перехватывается");

// Повторный destroy

watcher.destroy();

emit("input", input);
emit("submit");
emit("reset");

check(
  watcher.counts.input === 2 &&
    watcher.counts.submit === 1 &&
    watcher.counts.reset === 1,
  "Повторный destroy безопасен",
);

// Ошибка первого render не должна оставлять подписки на форме.

const otherForm = document.createElement("form");
let renderFailed = false;

try {
  new FormWatcher(otherForm, "#stats");
} catch (error) {
  renderFailed = error instanceof TypeError;
}

const submitAfterError = emit("submit", otherForm);

check(
  renderFailed && !submitAfterError.defaultPrevented,
  "После ошибки создания FormWatcher отправка формы остаётся доступной",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
