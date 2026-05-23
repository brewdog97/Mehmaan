import { Guest, GuestEventAssignment } from "./types";
import { v4 as uuid } from "uuid";

interface RawRow {
  [key: string]: string;
}

function normalizeKey(key: string): string {
  return key.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function findColumn(row: RawRow, targets: string[]): string {
  for (const key of Object.keys(row)) {
    const norm = normalizeKey(key);
    if (targets.includes(norm)) return row[key]?.trim() || "";
  }
  return "";
}

export function parseCSV(text: string): RawRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  const rows: RawRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    const row: RawRow = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || "";
    });
    rows.push(row);
  }

  return rows;
}

export function csvRowsToGuests(rows: RawRow[], eventIds: string[]): Guest[] {
  return rows
    .map((row) => {
      const name = findColumn(row, ["name", "fullname", "guestname", "guest"]);
      if (!name) return null;

      const phone = findColumn(row, ["phone", "phonenumber", "mobile", "cell", "contact"]);
      const instagram = findColumn(row, ["instagram", "ig", "insta"]);
      const rel = findColumn(row, ["relationship", "relation", "type", "category", "group", "tag"]);

      const assignments: GuestEventAssignment[] = eventIds.map((eventId) => ({
        eventId,
        status: "not_yet",
      }));

      return {
        id: uuid(),
        name,
        phone: phone || undefined,
        instagram: instagram || undefined,
        relationship: rel || undefined,
        assignments,
        createdAt: new Date().toISOString(),
      } as Guest;
    })
    .filter((g): g is Guest => g !== null);
}
