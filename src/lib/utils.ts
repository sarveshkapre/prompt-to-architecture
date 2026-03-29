import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function titleToShortLabel(value: string) {
  const trimmed = value.trim();
  if (trimmed.length <= 20) {
    return trimmed;
  }

  const initials = trimmed
    .split(/\s+/)
    .slice(0, 4)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials.length >= 2 ? initials : `${trimmed.slice(0, 17)}…`;
}

export function safeJsonParse<T>(value: string) {
  try {
    return {
      data: JSON.parse(value) as T,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error("Invalid JSON"),
    };
  }
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function dedupe<T>(items: T[]) {
  return [...new Set(items)];
}
