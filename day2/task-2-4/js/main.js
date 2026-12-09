// Приватность по соглашению

export class AccountPublic {
  constructor(balance) {
    this._balance = balance;
  }

  get balance() {
    return this._balance;
  }
}

// Приватность через замыкание

export function createAccount(balance) {
  return {
    get balance() {
      return balance;
    },
  };
}

// Настоящая приватность

export class Account {
  #balance;

  constructor(balance) {
    this.#balance = balance;
  }

  get balance() {
    return this.#balance;
  }

  static isAccount(obj) {
    return #balance in obj;
  }
}

// Демонстрация

const publicAccount = new AccountPublic(100);
const closureAccount = createAccount(100);
const privateAccount = new Account(100);

// Попытки изменить баланс

publicAccount._balance = 500;
closureAccount._balance = 500;
privateAccount["#balance"] = 500;

console.log("Соглашение:", publicAccount.balance);
console.log("Замыкание:", closureAccount.balance);
console.log("Приватное поле:", privateAccount.balance);

// Проверка подлинности

console.log(Account.isAccount(privateAccount));
console.log(Account.isAccount({ balance: 100 }));

// Демонстрация ошибки разбора модуля

import("./syntax-error.js").catch((error) => {
  console.log("Ошибка модуля:", error.name);
});
