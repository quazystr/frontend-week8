import { FormWatcher } from "./main.js";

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

const form = document.createElement("form");
const field = document.createElement("input");
form.append(field);

function send(type, target = form) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

let failed = false;
try {
  new FormWatcher(form, {});
} catch (error) {
  failed = error instanceof TypeError;
}
check(failed && !send("submit"), "Ошибка вывода не оставляет подписку");

const outputs = {
  input: document.createElement("output"),
  submit: document.createElement("output"),
  reset: document.createElement("output"),
};
const watcher = new FormWatcher(form, outputs);
send("input", field);
send("input", field);
check(send("submit"), "Отправка отменена");
send("reset");
check(outputs.input.value === "2", "Два события ввода");
check(outputs.submit.value === "1", "Одна отправка");
check(outputs.reset.value === "1", "Один сброс");

watcher.destroy();
watcher.destroy();
send("input", field);
send("reset");
check(!send("submit"), "После destroy отправка свободна");
check(
  outputs.input.value === "2" && outputs.submit.value === "1" &&
    outputs.reset.value === "1",
  "После двух destroy все три счётчика остаются прежними",
);

document.querySelector("#result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
