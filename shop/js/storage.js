import { StorageError } from "./errors.js";

export const CART_KEY = "shop.cart.v1";

export function readCart(storage) {
  try {
    const target = storage ?? window.localStorage;

    const value = target.getItem(CART_KEY);

    if (value === null) {
      return undefined;
    }

    return JSON.parse(value);
  } catch (error) {
    throw new StorageError(
      "Не удалось прочитать сохранённую корзину",
      CART_KEY,
      { cause: error },
    );
  }
}

export function writeCart(raw, storage) {
  try {
    const target = storage ?? window.localStorage;

    target.setItem(CART_KEY, JSON.stringify(raw));
  } catch (error) {
    throw new StorageError("Не удалось сохранить корзину", CART_KEY, {
      cause: error,
    });
  }
}
