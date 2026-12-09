const animal = {
  legs: 4,
  isAlive: true,

  eat() {
    return "Животное ест";
  },
};

const bird = Object.create(animal);

bird.hasWings = true;

bird.fly = function () {
  return "Птица летит";
};

const penguin = Object.create(bird);

penguin.name = "Пингвин";

penguin.fly = function () {
  return "Пингвин не умеет летать";
};

console.log(animal.legs);
console.log(bird.legs);
console.log(penguin.legs);
console.log(penguin.isAlive);
console.log(penguin.hasWings);
console.log(penguin.name);
console.log(bird.fly());
console.log(penguin.fly());
console.log(penguin.eat());
console.log(penguin.color);

console.log("До изменения:", penguin.legs);

penguin.legs = 2;

console.log("Penguin:", penguin.legs);
console.log("Bird:", bird.legs);
console.log("Animal:", animal.legs);
