import { Store } from "./main.js";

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

const store = new Store();

const controllerA = new AbortController();
const controllerB = new AbortController();

let callsA = 0;
let callsB = 0;
let lastEvent = null;

// Наследование

check(store instanceof Store, "Экземпляр Store");

check(store instanceof EventTarget, "Наследование EventTarget");

// Начальное состояние

check(store.getSnapshot().count === 0, "Начальный счётчик");

check(store.getSnapshot().settings.theme === "light", "Начальная тема");

// Защита состояния

const snapshot = store.getSnapshot();

snapshot.count = 999;
snapshot.settings.theme = "dark";

check(store.getSnapshot().count === 0, "Защита счётчика");

check(
  store.getSnapshot().settings.theme === "light",
  "Защита вложенного объекта",
);

// Подписчики

store.addEventListener(
  "statechange",
  () => {
    callsA++;
  },
  { signal: controllerA.signal },
);

store.addEventListener(
  "statechange",
  (event) => {
    callsB++;
    lastEvent = event;
  },
  { signal: controllerB.signal },
);

// Изменение состояния

store.increment();

check(callsA === 1, "Подписчик A получил событие");

check(callsB === 1, "Подписчик B получил событие");

check(lastEvent instanceof CustomEvent, "Собственное событие");

check(lastEvent.type === "statechange", "Название события");

check(lastEvent.detail.count === 1, "Данные события");

// Изменение detail

lastEvent.detail.count = 999;
lastEvent.detail.settings.theme = "dark";

check(
  store.getSnapshot().count === 1,
  "Изменение detail не влияет на состояние",
);

check(
  store.getSnapshot().settings.theme === "light",
  "Вложенный detail безопасен",
);

// Отключение подписчика A

controllerA.abort();

store.increment();

check(callsA === 1, "Подписчик A отключён");

check(callsB === 2, "Подписчик B работает");

check(lastEvent.detail.count === 2, "Обновлённое состояние");

// Изменение темы

store.setTheme("dark");

check(lastEvent.detail.settings.theme === "dark", "Событие изменения темы");

check(callsB === 3, "Получено событие темы");

// Повторная установка темы

store.setTheme("dark");

check(callsB === 3, "Нет события без изменения состояния");

// Некорректная тема

checkThrows(() => store.setTheme("unknown"), RangeError, "Некорректная тема");

// Отключение второго подписчика

controllerB.abort();

store.increment();

check(callsA === 1 && callsB === 3, "Все подписчики отключены");

check(store.getSnapshot().count === 3, "Store работает без подписчиков");

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
