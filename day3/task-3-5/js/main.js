import { Countdown } from "./countdown.js";

const time = document.getElementById("time");
const status = document.getElementById("status");

const controller = new AbortController();

function render(snapshot) {
  const totalSeconds = Math.ceil(snapshot.remainingMs / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  time.textContent =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  status.textContent = snapshot.running
    ? "Таймер работает"
    : "Таймер остановлен";
}

const timer = new Countdown(10000, {
  onTick: render,

  onFinish() {
    status.textContent = "Таймер завершён";
    console.log("Finish");
  },
});

const options = {
  signal: controller.signal,
};

document
  .getElementById("start")
  .addEventListener("click", () => timer.start(), options);

document
  .getElementById("pause")
  .addEventListener("click", () => timer.pause(), options);

document
  .getElementById("reset")
  .addEventListener("click", () => timer.reset(), options);

document.getElementById("destroy").addEventListener(
  "click",
  () => {
    timer.destroy();
    controller.abort();

    status.textContent = "Таймер уничтожен";
  },
  options,
);

render(timer.getSnapshot());
