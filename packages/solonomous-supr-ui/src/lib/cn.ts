import { clsx, type ClassValue } from "clsx"

/** Joins class names (clsx). No tailwind-merge: components keep their class lists conflict-free instead. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
