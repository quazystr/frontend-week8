export class Component {
  #abortController = null;

  mount(root) {
    if (this.#abortController !== null) {
      return false;
    }

    if (!(root instanceof Element)) {
      throw new TypeError("Ожидается DOM-элемент");
    }

    this.#abortController = new AbortController();

    try {
      this.onMount(root, this.#abortController.signal);
    } catch (error) {
      this.destroy();

      throw error;
    }

    return true;
  }

  destroy() {
    if (this.#abortController === null) {
      return false;
    }

    this.#abortController.abort();
    this.#abortController = null;

    this.onDestroy();

    return true;
  }

  onMount(root, signal) {}

  onDestroy() {}
}
