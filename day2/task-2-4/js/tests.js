import { AccountPublic, createAccount, Account } from "./main.js";

let passed = 0;
let total = 0;

function check(condition, message) {
  total++;
  console.assert(condition, message);

  if (condition) {
    passed++;
  }
}

const publicAccount = new AccountPublic(100);
const closureAccount = createAccount(100);
const privateAccount = new Account(100);

// Начальные значения

check(publicAccount.balance === 100, "Соглашение");
check(closureAccount.balance === 100, "Замыкание");
check(privateAccount.balance === 100, "Приватное поле");

// Попытки изменить баланс

publicAccount._balance = 500;
closureAccount._balance = 500;
privateAccount["#balance"] = 500;

check(publicAccount.balance === 500, "Баланс изменён");
check(closureAccount.balance === 100, "Замыкание защищено");
check(privateAccount.balance === 100, "Поле защищено");

check(privateAccount["#balance"] === 500, "Создано отдельное свойство");

// Проверка подлинности

check(Account.isAccount(privateAccount), "Настоящий Account");

check(!Account.isAccount({ balance: 100 }), "Обычный объект");

check(!Account.isAccount({ "#balance": 100 }), "Поддельное приватное поле");

// Проверка синтаксической ошибки

let syntaxError = false;

try {
  await import("./syntax-error.js");
} catch (error) {
  syntaxError = error instanceof SyntaxError;
}

check(syntaxError, "Ошибка разбора модуля");

document.getElementById("result").textContent =
  `Пройдено ${passed} из ${total} проверок`;
