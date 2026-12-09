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

penguin.legs = 2;

function getOwnAndInherited(obj) {
  const own = [];
  const inherited = [];

  for (const key in obj) {
    if (Object.hasOwn(obj, key)) {
      own.push(key);
    } else {
      inherited.push(key);
    }
  }

  return {
    own,
    inherited,
  };
}

export { animal, bird, penguin, getOwnAndInherited };
