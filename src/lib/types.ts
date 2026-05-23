export type InviteStatus = "not_yet" | "sent" | "delivered";

export const STATUS_LABELS: Record<InviteStatus, string> = {
  not_yet: "Not sent",
  sent: "Invitation sent",
  delivered: "Delivered",
};

export const DEFAULT_RELATIONSHIPS = [
  "Close family",
  "Extended family",
  "Close friends",
  "Family friends",
  "Work colleagues",
  "Neighbors",
];

export type EventColorKey = "mehndi" | "nikkah" | "valima" | "dholki" | "mayoun" | string;

export const EVENT_COLORS: Record<string, { color: string; soft: string; letter: string }> = {
  mehndi:  { color: "var(--m-mehndi)",  soft: "var(--m-mehndi-soft)",  letter: "M" },
  nikkah:  { color: "var(--m-nikkah)",  soft: "var(--m-nikkah-soft)",  letter: "N" },
  valima:  { color: "var(--m-valima)",  soft: "var(--m-valima-soft)",  letter: "V" },
  dholki:  { color: "var(--m-accent)",  soft: "var(--m-accent-soft)",  letter: "D" },
  mayoun:  { color: "var(--m-deep)",    soft: "var(--m-accent-soft)",  letter: "Y" },
};

export const SUGGESTED_EVENTS = [
  { name: "Mehndi",    colorKey: "mehndi" },
  { name: "Nikkah",    colorKey: "nikkah" },
  { name: "Valima",    colorKey: "valima" },
  { name: "Dholki",    colorKey: "dholki" },
  { name: "Mayoun",    colorKey: "mayoun" },
];

export interface WeddingEvent {
  id: string;
  name: string;
  colorKey: EventColorKey;
  date?: string;
  time?: string;
  venue?: string;
  sortOrder: number;
}

export interface GuestEventAssignment {
  eventId: string;
  status: InviteStatus;
  sentAt?: string;
  deliveredAt?: string;
}

export interface Guest {
  id: string;
  name: string;
  phone?: string;
  instagram?: string;
  relationship?: string;
  note?: string;
  assignments: GuestEventAssignment[];
  createdAt: string;
}

export interface Wedding {
  id: string;
  partner1: string;
  partner2: string;
  startDate?: string;
  endDate?: string;
  city?: string;
  events: WeddingEvent[];
  guests: Guest[];
  relationships: string[];
  createdAt: string;
}

export function getEventColor(colorKey: string) {
  return EVENT_COLORS[colorKey] || { color: "var(--m-accent)", soft: "var(--m-accent-soft)", letter: colorKey[0]?.toUpperCase() || "?" };
}

export function getGuestAssignment(guest: Guest, eventId: string): GuestEventAssignment | undefined {
  return guest.assignments.find((a) => a.eventId === eventId);
}

export function isGuestInvitedTo(guest: Guest, eventId: string): boolean {
  return guest.assignments.some((a) => a.eventId === eventId);
}
