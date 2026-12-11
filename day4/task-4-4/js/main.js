// Часть 1. Намеренно плохая иерархия

export class KeyValueStore {
  constructor(storage) {
    this.storage = storage;
  }

  set(key, value) {
    this.storage.setItem(key, value);
  }
}

export class ValidatedStore extends KeyValueStore {
  constructor(storage, validate) {
    super(storage);

    this.validate = validate;
  }

  set(key, value) {
    this.validate(key, value);

    super.set(key, value);
  }
}

export class DebouncedValidatedStore extends ValidatedStore {
  constructor(storage, validate, debounce) {
    super(storage, validate);

    this.debounce = debounce;
  }

  set(key, value) {
    this.debounce(key, () => {
      super.set(key, value);
    });
  }
}

export class LoggedDebouncedValidatedStore extends DebouncedValidatedStore {
  constructor(storage, validate, debounce, log) {
    super(storage, validate, debounce);

    this.log = log;
  }

  set(key, value) {
    super.set(key, value);

    this.log(`Запланировано: ${key}=${value}`);
  }
}

// Часть 2. Композиция

export class SettingsRepository {
  #storage;
  #validate;
  #debounce;
  #log;

  constructor({ storage, validate, debounce, log }) {
    this.#storage = storage;
    this.#validate = validate;
    this.#debounce = debounce;
    this.#log = log;
  }

  set(key, value) {
    this.#validate(key, value);

    this.#debounce(key, () => {
      this.#storage.setItem(key, value);

      this.#log(`Сохранено: ${key}=${value}`);
    });
  }
}

// Часть 3. Независимые зависимости

export function validateSetting(key, value) {
  if (key === "theme" && (value === "light" || value === "dark")) {
    return;
  }

  if (key === "name" && typeof value === "string" && value.trim() !== "") {
    return;
  }

  throw new RangeError("Некорректная настройка");
}

export function createDebounce(delay = 400, onError = console.error) {
  const pending = new Map();

  return (key, write) => {
    clearTimeout(pending.get(key));

    const id = setTimeout(() => {
      pending.delete(key);

      try {
        write();
      } catch (error) {
        onError(error);
      }
    }, delay);

    pending.set(key, id);
  };
}

export function immediate(key, write) {
  write();
}

// Часть 4. Демонстрация

const nameInput = document.getElementById("name");
const themeInput = document.getElementById("theme");

const saveName = document.getElementById("save-name");
const saveTheme = document.getElementById("save-theme");

const result = document.getElementById("result");

if (nameInput && themeInput && saveName && saveTheme && result) {
  function log(message) {
    result.textContent += `${message}\n`;

    console.log(message);
  }

  const nameRepository = new SettingsRepository({
    storage: localStorage,
    validate: validateSetting,
    debounce: createDebounce(400, (error) => {
      log(error.message);
    }),
    log,
  });

  const themeRepository = new SettingsRepository({
    storage: localStorage,
    validate: validateSetting,
    debounce: immediate,
    log,
  });

  const controller = new AbortController();
  const options = { signal: controller.signal };

  saveName.addEventListener(
    "click",
    () => {
      try {
        nameRepository.set("name", nameInput.value);
      } catch (error) {
        log(error.message);
      }
    },
    options,
  );

  saveTheme.addEventListener(
    "click",
    () => {
      try {
        themeRepository.set("theme", themeInput.value);
      } catch (error) {
        log(error.message);
      }
    },
    options,
  );

  window.addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) {
        controller.abort();
      }
    },
    options,
  );
}
