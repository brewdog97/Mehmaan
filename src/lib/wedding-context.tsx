"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Wedding, WeddingEvent, Guest, InviteStatus, GuestEventAssignment } from "./types";
import { getWedding, saveWedding } from "./storage";

interface WeddingContextType {
  wedding: Wedding | null;
  setWedding: (w: Wedding) => void;
  addEvent: (event: WeddingEvent) => void;
  updateEvent: (event: WeddingEvent) => void;
  deleteEvent: (eventId: string) => void;
  addGuest: (guest: Guest) => void;
  updateGuest: (guest: Guest) => void;
  deleteGuest: (guestId: string) => void;
  deleteGuests: (guestIds: string[]) => void;
  toggleEventAssignment: (guestId: string, eventId: string) => void;
  cycleStatus: (guestId: string, eventId: string) => void;
  setStatus: (guestId: string, eventId: string, status: InviteStatus) => void;
  bulkMarkSent: (guestIds: string[], eventId?: string) => void;
  addRelationshipTag: (tag: string) => void;
  getEventGuests: (eventId: string) => Guest[];
  getEventStats: (eventId: string) => { total: number; delivered: number; sent: number; notYet: number };
  getTotalStats: () => { total: number; delivered: number; sent: number; notYet: number };
}

const WeddingContext = createContext<WeddingContextType | null>(null);

export function WeddingProvider({ children }: { children: React.ReactNode }) {
  const [wedding, setWeddingState] = useState<Wedding | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setWeddingState(getWedding());
    setLoaded(true);
  }, []);

  const persist = useCallback((w: Wedding) => {
    setWeddingState(w);
    saveWedding(w);
  }, []);

  const setWedding = useCallback((w: Wedding) => persist(w), [persist]);

  const addEvent = useCallback(
    (event: WeddingEvent) => {
      if (!wedding) return;
      persist({ ...wedding, events: [...wedding.events, event] });
    },
    [wedding, persist]
  );

  const updateEvent = useCallback(
    (event: WeddingEvent) => {
      if (!wedding) return;
      persist({
        ...wedding,
        events: wedding.events.map((e) => (e.id === event.id ? event : e)),
      });
    },
    [wedding, persist]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      if (!wedding) return;
      persist({
        ...wedding,
        events: wedding.events.filter((e) => e.id !== eventId),
        guests: wedding.guests.map((g) => ({
          ...g,
          assignments: g.assignments.filter((a) => a.eventId !== eventId),
        })),
      });
    },
    [wedding, persist]
  );

  const addGuest = useCallback(
    (guest: Guest) => {
      if (!wedding) return;
      persist({ ...wedding, guests: [...wedding.guests, guest] });
    },
    [wedding, persist]
  );

  const updateGuest = useCallback(
    (guest: Guest) => {
      if (!wedding) return;
      persist({
        ...wedding,
        guests: wedding.guests.map((g) => (g.id === guest.id ? guest : g)),
      });
    },
    [wedding, persist]
  );

  const deleteGuest = useCallback(
    (guestId: string) => {
      if (!wedding) return;
      persist({
        ...wedding,
        guests: wedding.guests.filter((g) => g.id !== guestId),
      });
    },
    [wedding, persist]
  );

  const deleteGuests = useCallback(
    (guestIds: string[]) => {
      if (!wedding) return;
      const idSet = new Set(guestIds);
      persist({
        ...wedding,
        guests: wedding.guests.filter((g) => !idSet.has(g.id)),
      });
    },
    [wedding, persist]
  );

  const toggleEventAssignment = useCallback(
    (guestId: string, eventId: string) => {
      if (!wedding) return;
      persist({
        ...wedding,
        guests: wedding.guests.map((g) => {
          if (g.id !== guestId) return g;
          const existing = g.assignments.find((a) => a.eventId === eventId);
          if (existing) {
            return { ...g, assignments: g.assignments.filter((a) => a.eventId !== eventId) };
          }
          return {
            ...g,
            assignments: [...g.assignments, { eventId, status: "not_yet" as InviteStatus }],
          };
        }),
      });
    },
    [wedding, persist]
  );

  const cycleStatus = useCallback(
    (guestId: string, eventId: string) => {
      if (!wedding) return;
      const order: InviteStatus[] = ["not_yet", "sent", "delivered"];
      persist({
        ...wedding,
        guests: wedding.guests.map((g) => {
          if (g.id !== guestId) return g;
          const assignment = g.assignments.find((a) => a.eventId === eventId);
          if (!assignment) {
            return {
              ...g,
              assignments: [...g.assignments, { eventId, status: "not_yet" as InviteStatus }],
            };
          }
          const nextIdx = (order.indexOf(assignment.status) + 1) % order.length;
          const nextStatus = order[nextIdx];
          return {
            ...g,
            assignments: g.assignments.map((a) =>
              a.eventId === eventId
                ? {
                    ...a,
                    status: nextStatus,
                    sentAt: nextStatus === "sent" ? new Date().toISOString() : a.sentAt,
                    deliveredAt: nextStatus === "delivered" ? new Date().toISOString() : a.deliveredAt,
                  }
                : a
            ),
          };
        }),
      });
    },
    [wedding, persist]
  );

  const setStatus = useCallback(
    (guestId: string, eventId: string, status: InviteStatus) => {
      if (!wedding) return;
      persist({
        ...wedding,
        guests: wedding.guests.map((g) => {
          if (g.id !== guestId) return g;
          return {
            ...g,
            assignments: g.assignments.map((a) =>
              a.eventId === eventId
                ? {
                    ...a,
                    status,
                    sentAt: status === "sent" ? new Date().toISOString() : a.sentAt,
                    deliveredAt: status === "delivered" ? new Date().toISOString() : a.deliveredAt,
                  }
                : a
            ),
          };
        }),
      });
    },
    [wedding, persist]
  );

  const bulkMarkSent = useCallback(
    (guestIds: string[], eventId?: string) => {
      if (!wedding) return;
      const idSet = new Set(guestIds);
      persist({
        ...wedding,
        guests: wedding.guests.map((g) => {
          if (!idSet.has(g.id)) return g;
          return {
            ...g,
            assignments: g.assignments.map((a) => {
              if (eventId && a.eventId !== eventId) return a;
              if (a.status !== "not_yet") return a;
              return { ...a, status: "sent" as InviteStatus, sentAt: new Date().toISOString() };
            }),
          };
        }),
      });
    },
    [wedding, persist]
  );

  const addRelationshipTag = useCallback(
    (tag: string) => {
      if (!wedding) return;
      if (wedding.relationships.includes(tag)) return;
      persist({ ...wedding, relationships: [...wedding.relationships, tag] });
    },
    [wedding, persist]
  );

  const getEventGuests = useCallback(
    (eventId: string): Guest[] => {
      if (!wedding) return [];
      return wedding.guests.filter((g) => g.assignments.some((a) => a.eventId === eventId));
    },
    [wedding]
  );

  const getEventStats = useCallback(
    (eventId: string) => {
      const guests = getEventGuests(eventId);
      let delivered = 0, sent = 0, notYet = 0;
      for (const g of guests) {
        const a = g.assignments.find((a) => a.eventId === eventId);
        if (!a) continue;
        if (a.status === "delivered") delivered++;
        else if (a.status === "sent") sent++;
        else notYet++;
      }
      return { total: guests.length, delivered, sent, notYet };
    },
    [getEventGuests]
  );

  const getTotalStats = useCallback(() => {
    if (!wedding) return { total: 0, delivered: 0, sent: 0, notYet: 0 };
    let delivered = 0, sent = 0, notYet = 0;
    for (const g of wedding.guests) {
      for (const a of g.assignments) {
        if (a.status === "delivered") delivered++;
        else if (a.status === "sent") sent++;
        else notYet++;
      }
    }
    return { total: wedding.guests.length, delivered, sent, notYet };
  }, [wedding]);

  if (!loaded) return null;

  return (
    <WeddingContext.Provider
      value={{
        wedding,
        setWedding,
        addEvent,
        updateEvent,
        deleteEvent,
        addGuest,
        updateGuest,
        deleteGuest,
        deleteGuests,
        toggleEventAssignment,
        cycleStatus,
        setStatus,
        bulkMarkSent,
        addRelationshipTag,
        getEventGuests,
        getEventStats,
        getTotalStats,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) throw new Error("useWedding must be used within WeddingProvider");
  return ctx;
}
