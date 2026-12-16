export class AppError extends Error {
  constructor(message, options) {
    super(message, options);

    this.name = this.constructor.name;
  }
}

export class ValidationError extends AppError {
  constructor(message, field, options) {
    super(message, options);

    this.field = field;
  }
}

export class NetworkError extends AppError {
  constructor(message, status, options) {
    super(message, options);

    this.status = status;
  }
}

export class StorageError extends AppError {
  constructor(message, key, options) {
    super(message, options);

    this.key = key;
  }
}
