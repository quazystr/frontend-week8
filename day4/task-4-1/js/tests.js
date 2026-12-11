import {
  AppError,
  ValidationError,
  StorageError,
  NetworkError,
  handleError,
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

const cause = new Error("Исходная причина");

const validation = new ValidationError("email", "Ошибка", { cause });

const storage = new StorageError("settings", "Ошибка", { cause });

const network = new NetworkError(503, "Ошибка", { cause });

// Проверка наследования и контекста

const cases = [
  [validation, ValidationError, "field", "email"],
  [storage, StorageError, "key", "settings"],
  [network, NetworkError, "status", 503],
];

for (const [error, ErrorClass, key, value] of cases) {
  check(error instanceof ErrorClass, "Тип ошибки");

  check(error instanceof AppError && error instanceof Error, "Наследование");

  check(error.name === ErrorClass.name, "Имя ошибки");

  check(error[key] === value, "Контекст ошибки");

  check(error.cause === cause, "Исходная причина");
}

// Обработка ошибок с одинаковым message

check(handleError(validation) === "Проверьте поле: email", "ValidationError");

check(
  handleError(storage) === "Не удалось сохранить данные: settings",
  "StorageError",
);

check(handleError(network) === "Ошибка сети: 503", "NetworkError");

// Неизвестная ошибка

check(
  handleError(new Error("Ошибка")) === "Произошла неизвестная ошибка",
  "Неизвестный тип",
);

// Проверка глубины наследования

check(
  [ValidationError, StorageError, NetworkError].every(
    (ErrorClass) =>
      Object.getPrototypeOf(ErrorClass.prototype) === AppError.prototype,
  ),
  "Прямые наследники",
);

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
