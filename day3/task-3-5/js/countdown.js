export class Countdown {
  #timeoutId = null;
  #deadline = 0;
  #remainingMs;
  #durationMs;
  #runId = 0;
  #running = false;
  #destroyed = false;

  #onTick;
  #onFinish;
  #now;
  #schedule;
  #cancel;

  constructor(
    durationMs,
    {
      onTick = () => {},
      onFinish = () => {},
      now = () => performance.now(),
      schedule = (fn, delay) => setTimeout(fn, delay),
      cancel = (id) => clearTimeout(id),
    } = {},
  ) {
    if (typeof durationMs !== "number") {
      throw new TypeError("Ожидается число");
    }

    if (!Number.isFinite(durationMs) || durationMs <= 0) {
      throw new RangeError("Некорректная длительность");
    }

    this.#durationMs = durationMs;
    this.#remainingMs = durationMs;

    this.#onTick = onTick;
    this.#onFinish = onFinish;

    this.#now = now;
    this.#schedule = schedule;
    this.#cancel = cancel;
  }

  getSnapshot() {
    return {
      remainingMs: this.#running
        ? Math.max(0, this.#deadline - this.#now())
        : this.#remainingMs,

      running: this.#running,
      destroyed: this.#destroyed,
    };
  }

  start() {
    if (this.#destroyed || this.#running || this.#remainingMs === 0) {
      return false;
    }

    this.#running = true;
    this.#deadline = this.#now() + this.#remainingMs;

    const runId = ++this.#runId;

    this.#tick(runId);

    return true;
  }

  #tick(runId) {
    if (!this.#running || this.#destroyed || runId !== this.#runId) {
      return;
    }

    this.#timeoutId = null;

    this.#remainingMs = Math.max(0, this.#deadline - this.#now());

    if (this.#remainingMs === 0) {
      this.#running = false;

      this.#onTick(this.getSnapshot());

      if (runId === this.#runId && !this.#destroyed) {
        this.#onFinish();
      }

      return;
    }

    this.#onTick(this.getSnapshot());

    if (this.#running && !this.#destroyed && runId === this.#runId) {
      this.#timeoutId = this.#schedule(
        () => this.#tick(runId),
        Math.min(250, this.#remainingMs),
      );
    }
  }

  #stop() {
    this.#runId++;
    this.#running = false;

    if (this.#timeoutId !== null) {
      this.#cancel(this.#timeoutId);
      this.#timeoutId = null;
    }
  }

  pause() {
    if (!this.#running || this.#destroyed) {
      return false;
    }

    this.#remainingMs = Math.max(0, this.#deadline - this.#now());

    this.#stop();

    this.#onTick(this.getSnapshot());

    return true;
  }

  reset() {
    if (this.#destroyed) return false;

    this.#stop();

    this.#remainingMs = this.#durationMs;
    this.#deadline = 0;

    this.#onTick(this.getSnapshot());

    return true;
  }

  destroy() {
    if (this.#destroyed) return;

    this.#remainingMs = this.getSnapshot().remainingMs;

    this.#stop();

    this.#destroyed = true;

    this.#onTick = null;
    this.#onFinish = null;
  }
}
