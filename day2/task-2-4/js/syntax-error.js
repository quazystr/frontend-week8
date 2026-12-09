import { Account } from "./main.js";

console.log("Начало модуля");

const account = new Account(100);

account.#balance = 500;

console.log("Конец модуля");
