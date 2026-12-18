import { randomInt } from 'node:crypto';

const LOWER = 'abcdefghijklmnopqrstuvwxyz';

export const randomLetters = (length: number): string =>
  Array.from({ length }, () => LOWER[randomInt(LOWER.length)]).join('');

/** Digits only, never starting with 0 (OrangeHRM ids are compared as text but displayed sorted). */
export const randomDigits = (length: number): string =>
  String(randomInt(1, 10)) + Array.from({ length: length - 1 }, () => randomInt(10)).join('');

export const pick = <T>(items: readonly T[]): T => items[randomInt(items.length)];

export const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
