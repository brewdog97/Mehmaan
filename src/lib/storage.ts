import { Wedding } from "./types";

const STORAGE_KEY = "mehmaan_wedding";

export function getWedding(): Wedding | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data) as Wedding;
  } catch {
    return null;
  }
}

export function saveWedding(wedding: Wedding): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wedding));
}

export function clearWedding(): void {
  localStorage.removeItem(STORAGE_KEY);
}
