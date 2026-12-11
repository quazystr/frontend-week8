export class AppError extends Error {
  constructor(message, options) {
    super(message, options);

    this.name = this.constructor.name;
  }
}

export class ValidationError extends AppError {
  constructor(field, message, options) {
    super(message, options);

    this.field = field;
  }
}

export class StorageError extends AppError {
  constructor(key, message, options) {
    super(message, options);

    this.key = key;
  }
}

export class NetworkError extends AppError {
  constructor(status, message, options) {
    super(message, options);

    this.status = status;
  }
}

// Обработка ошибок

export function handleError(error) {
  if (error instanceof ValidationError) {
    return `Проверьте поле: ${error.field}`;
  }

  if (error instanceof StorageError) {
    return `Не удалось сохранить данные: ${error.key}`;
  }

  if (error instanceof NetworkError) {
    return `Ошибка сети: ${error.status}`;
  }

  return "Произошла неизвестная ошибка";
}

// Демонстрация исходных причин

function validate() {
  try {
    JSON.parse("{broken");
  } catch (cause) {
    throw new ValidationError("cart", "Корзина повреждена", { cause });
  }
}

function save() {
  const cause = new Error("Хранилище недоступно");

  throw new StorageError("settings", "Ошибка сохранения", { cause });
}

function request() {
  const cause = new Error("Сервер недоступен");

  throw new NetworkError(503, "Ошибка запроса", { cause });
}

// Работа с DOM

const result = document.getElementById("result");

const actions = {
  validation: validate,
  storage: save,
  network: request,
};

for (const [id, action] of Object.entries(actions)) {
  const button = document.getElementById(id);

  button?.addEventListener("click", () => {
    try {
      action();
    } catch (error) {
      result.textContent = handleError(error);

      console.log("Ошибка:", error);
      console.log("Тип:", error.name);
      console.log("Причина:", error.cause);

      console.log(error instanceof AppError);
      console.log(error instanceof Error);
    }
  });
}
