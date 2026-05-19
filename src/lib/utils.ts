import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toCamelCaseKey(key: string) {
  return key.replaceAll(/[-_]+(.)/g, (_, char) => char.toUpperCase());
}

export function toCamelCaseObject(obj: any) {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [
      toCamelCaseKey(key),
      value,
    ])
  );
}