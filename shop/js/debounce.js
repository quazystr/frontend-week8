export function debounce(fn, delay = 300) {
  let timer = null;
  let lastArgs = [];

  function flush() {
    if (timer === null) {
      return false;
    }

    clearTimeout(timer);

    const args = lastArgs;

    timer = null;
    lastArgs = [];

    fn(...args);

    return true;
  }

  function debounced(...args) {
    lastArgs = args;

    if (timer !== null) {
      clearTimeout(timer);
    }

    timer = setTimeout(flush, delay);
  }

  debounced.flush = flush;

  return debounced;
}
