import {
  LoggedDebouncedValidatedStore,
  SettingsRepository,
  validateSetting,
  createDebounce,
  immediate,
} from "./main.js";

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

// Тестовое хранилище вместо localStorage

const data = new Map();

const storage = {
  setItem(key, value) {
    data.set(key, value);
  },
};

const logs = [];

const log = (message) => logs.push(message);

// Управляемый debounce для тестов

const pending = new Map();

function manualDebounce(key, write) {
  pending.set(key, write);
}

function flush() {
  const callbacks = [...pending.values()];

  pending.clear();

  callbacks.forEach((write) => write());
}

// Проверка глубокой иерархии

const badStore = new LoggedDebouncedValidatedStore(
  storage,
  validateSetting,
  manualDebounce,
  log,
);

badStore.set("name", "Alex");

check(pending.size === 1, "Операция запланирована");

check(!data.has("name"), "Запись отложена");

check(
  logs[0] === "Запланировано: name=Alex",
  "Логирование запланированной операции",
);

flush();

check(data.get("name") === "Alex", "Сохранение");

// Тот же класс с немедленной записью темы
const instantStore = new LoggedDebouncedValidatedStore(
  storage,
  validateSetting,
  immediate,
  log,
);

instantStore.set("theme", "dark");
check(data.get("theme") === "dark", "Тема записана без flush");
check(logs[1] === "Запланировано: theme=dark", "Текст лога цепочки");
checkThrows(
  () => instantStore.set("theme", "blue"),
  RangeError,
  "Некорректная тема отклонена сразу",
);
check(
  data.get("theme") === "dark" && logs.length === 2,
  "Ошибка не меняет тему и не добавляет лог",
);

// Очистка перед проверкой композиции

data.clear();
logs.length = 0;

// Репозиторий с debounce

const repository = new SettingsRepository({
  storage,
  validate: validateSetting,
  debounce: manualDebounce,
  log,
});

repository.set("name", "Alex");

check(!data.has("name"), "Отложенное сохранение");

check(logs.length === 0, "До сохранения нет лога");

repository.set("name", "Max");

check(pending.size === 1, "Осталась последняя операция");

flush();

check(data.get("name") === "Max", "Последнее значение");

check(
  logs.length === 1 && logs[0] === "Сохранено: name=Max",
  "Лог после успешного сохранения",
);

// Репозиторий без debounce

const themeRepository = new SettingsRepository({
  storage,
  validate: validateSetting,
  debounce: immediate,
  log,
});

themeRepository.set("theme", "dark");

check(data.get("theme") === "dark", "Мгновенное сохранение темы");

check(logs[1] === "Сохранено: theme=dark", "Мгновенное логирование");

check(pending.size === 0, "Нет отложенных операций");

// Валидация темы

const logsBefore = logs.length;

checkThrows(
  () => themeRepository.set("theme", "invalid"),
  RangeError,
  "Некорректная тема",
);

check(data.get("theme") === "dark", "Тема не изменилась");

check(logs.length === logsBefore, "Нет лога успешного сохранения");

// Валидация имени

checkThrows(() => repository.set("name", ""), RangeError, "Пустое имя");

check(pending.size === 0, "Некорректная операция не запланирована");

// Проверка настоящего debounce

data.clear();

const realRepository = new SettingsRepository({
  storage,
  validate: validateSetting,
  debounce: createDebounce(10),
  log,
});

realRepository.set("name", "Alex");
realRepository.set("name", "Max");
realRepository.set("theme", "light");

check(data.size === 0, "Сохранение отложено");

await new Promise((resolve) => setTimeout(resolve, 50));

check(data.get("name") === "Max", "Настоящий debounce сохраняет последнее имя");

check(data.get("theme") === "light", "Разные ключи сохраняются независимо");

// Результат

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
