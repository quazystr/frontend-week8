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
