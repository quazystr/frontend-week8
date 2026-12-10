import { Countdown } from "./countdown.js";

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

// Искусственные часы

let now = 0;
let nextId = 0;

const pending = new Map();

function schedule(fn, delay) {
  const id = ++nextId;

  pending.set(id, {
    fn,
    deadline: now + delay,
  });

  return id;
}

function cancel(id) {
  pending.delete(id);
}

function advance(ms) {
  now += ms;

  for (const [id, task] of [...pending]) {
    if (task.deadline <= now && pending.has(id)) {
      pending.delete(id);
      task.fn();
    }
  }
}

let ticks = 0;
let finishes = 0;

const timer = new Countdown(1000, {
  now: () => now,
  schedule,
  cancel,

  onTick() {
    ticks++;
  },

  onFinish() {
    finishes++;
  },
});

// Некорректные данные

checkThrows(() => new Countdown("1000"), TypeError, "Некорректный тип");

checkThrows(() => new Countdown(0), RangeError, "Некорректная длительность");

// Начальное состояние

check(timer.getSnapshot().remainingMs === 1000, "Начальное время");

// Пять быстрых start

const results = [];

for (let i = 0; i < 5; i++) {
  results.push(timer.start());
}

check(results.filter(Boolean).length === 1, "Только один успешный start");

check(pending.size === 1, "Только один таймер");

// Reset -> Start

const oldCallback = [...pending.values()][0].fn;

timer.reset();
timer.start();

const ticksBefore = ticks;

oldCallback();

check(ticks === ticksBefore, "Старый callback проигнорирован");
check(pending.size === 1, "Новый цикл не повреждён");

check(
  timer.getSnapshot().remainingMs === 1000,
  "Время нового запуска сохранено",
);

// Точное время

advance(400);

check(timer.getSnapshot().remainingMs === 600, "Остаток вычислен от deadline");

// Pause

timer.pause();

check(pending.size === 0, "Таймер отменён");
check(!timer.getSnapshot().running, "Пауза");

advance(500);

check(timer.getSnapshot().remainingMs === 600, "Время на паузе не изменяется");

// Продолжение

check(timer.start() === true, "Продолжение");

advance(600);

check(timer.getSnapshot().remainingMs === 0, "Таймер завершён");

check(finishes === 1, "Один вызов onFinish");

check(timer.start() === false, "Запуск после завершения запрещён");

check(pending.size === 0, "Нет лишних таймеров");

// Новый запуск после reset

timer.reset();

check(timer.start() === true, "Запуск после reset");

// Destroy

const lateCallback = [...pending.values()][0].fn;

timer.destroy();

check(pending.size === 0, "Очистка при destroy");

const destroyedTicks = ticks;

lateCallback();

advance(1000);

check(
  ticks === destroyedTicks && finishes === 1,
  "Поздние callbacks не выполняются",
);

check(timer.start() === false, "Start после destroy");
check(timer.reset() === false, "Reset после destroy");

timer.destroy();

check(
  timer.getSnapshot().destroyed && pending.size === 0,
  "Повторный destroy безопасен",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
