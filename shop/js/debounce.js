export function debounce(fn, delay = 300) {
  let timer = null;
  let lastArgs = [];
  let lastThis;

  function flush() {
    if (timer === null) {
      return false;
    }

    clearTimeout(timer);

    const args = lastArgs;
    const context = lastThis;

    timer = null;
    lastArgs = [];
    lastThis = undefined;

    fn.apply(context, args);

    return true;
  }

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;

    if (timer !== null) {
      clearTimeout(timer);
    }

    timer = setTimeout(flush, delay);
  }

  debounced.flush = flush;

  return debounced;
}
