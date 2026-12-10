const obj = {
  method() {
    return this;
  },
};

class Example {
  method() {
    return this;
  }
}

const instance = new Example();

const objectMethod = obj.method;
const classMethod = instance.method;

console.log("Обычный объект:", objectMethod());
console.log("Класс:", classMethod());

console.log(objectMethod() === window);
console.log(classMethod() === undefined);
