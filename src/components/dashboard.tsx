"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWedding } from "@/lib/wedding-context";
import { getEventColor } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { GuestSheet } from "./guest-sheet";
import { EventDialog } from "./event-dialog";
import { ImportDialog } from "./import-dialog";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  MapPin,
  Plus,
  Send,
  Users,
} from "lucide-react";

export function Dashboard() {
  const router = useRouter();
  const { wedding, getEventStats, getTotalStats } = useWedding();
  const [guestSheetOpen, setGuestSheetOpen] = useState(false);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  if (!wedding) return null;

  const total = getTotalStats();

  return (
    <div className="p-8 max-w-5xl">
      {/* Hero */}
      <div className="mb-8">
        <p className="eyebrow mb-1">The wedding of</p>
        <h1 className="font-display text-4xl font-light text-m-ink tracking-tight leading-tight">
          {wedding.partner1} <em className="text-m-accent-ink font-light">&amp;</em> {wedding.partner2}
        </h1>
        <p className="font-mono-nums text-xs text-m-ink-3 mt-2 flex items-center gap-2">
          {wedding.startDate && (
            <span>
              {new Date(wedding.startDate).toLocaleDateString("en-PK", { month: "long", day: "numeric" })}
              {wedding.endDate && ` — ${new Date(wedding.endDate).toLocaleDateString("en-PK", { month: "long", day: "numeric", year: "numeric" })}`}
            </span>
          )}
          {wedding.startDate && <span className="text-m-ink-4">·</span>}
          <span>{wedding.events.length} events</span>
          <span className="text-m-ink-4">·</span>
          <span>{wedding.guests.length} guests</span>
        </p>
      </div>

      {/* Stats strip */}
      <div
        className="bg-m-bg-elev border border-m-line rounded-xl mb-8 grid grid-cols-4 divide-x divide-m-line"
        style={{ boxShadow: "var(--shadow-1)" }}
      >
        {[
          { label: "Total guests", value: total.total, hint: `across ${wedding.events.length} events` },
          { label: "Invites delivered", value: total.delivered, hint: "confirmed receipt" },
          { label: "Sent, awaiting", value: total.sent, hint: "in transit" },
          { label: "Still to send", value: total.notYet, hint: "not yet sent" },
        ].map((stat) => (
          <div key={stat.label} className="p-5">
            <p className="eyebrow mb-1">{stat.label}</p>
            <p className="font-display text-3xl font-light text-m-ink tracking-tight font-mono-nums">
              {stat.value}
            </p>
            <p className="font-mono-nums text-[10px] text-m-ink-4 mt-1">{stat.hint}</p>
          </div>
        ))}
      </div>

      {/* Events section */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="eyebrow mb-1">Events</p>
          <h2 className="font-display text-xl font-light text-m-ink tracking-tight">
            {wedding.events.length === 3 ? "Three nights, three lists" : `${wedding.events.length} events to manage`}
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setEventDialogOpen(true)}
          className="border-m-line text-m-ink-2 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Add event
        </Button>
      </div>

      {/* Event cards grid — Stat variant */}
      {wedding.events.length === 0 ? (
        <div className="bg-m-bg-elev border border-dashed border-m-line rounded-xl p-10 text-center mb-8">
          <Calendar className="w-8 h-8 text-m-ink-4 mx-auto mb-2" />
          <p className="text-sm text-m-ink-2">No events yet</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 border-m-line text-m-ink-2 cursor-pointer"
            onClick={() => setEventDialogOpen(true)}
          >
            Add your first event
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {wedding.events.map((event) => {
            const stats = getEventStats(event.id);
            const ec = getEventColor(event.colorKey);
            const isComplete = stats.total > 0 && stats.notYet === 0;
            const progress = stats.total > 0 ? ((stats.delivered + stats.sent) / stats.total) * 100 : 0;
            const dayOfWeek = event.date
              ? new Date(event.date).toLocaleDateString("en-PK", { weekday: "long" })
              : null;

            return (
              <button
                key={event.id}
                onClick={() => router.push(`/event/${event.id}`)}
                className="bg-m-bg-elev border border-m-line rounded-xl p-5 text-left transition-all hover:shadow-md cursor-pointer relative"
                style={{ boxShadow: "var(--shadow-1)" }}
              >
                {isComplete && (
                  <span
                    className="absolute top-3 right-3 text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{ backgroundColor: ec.soft, color: ec.color }}
                  >
                    <Check className="w-3 h-3" /> COMPLETE
                  </span>
                )}

                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: ec.color }}
                  />
                  <span className="eyebrow">{event.name}</span>
                </div>

                {dayOfWeek && (
                  <p className="font-display text-lg font-light text-m-ink tracking-tight">{dayOfWeek}</p>
                )}

                <div className="font-mono-nums text-[10px] text-m-ink-3 mt-1 space-y-0.5">
                  {event.date && (
                    <p className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(event.date).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}
                      {event.time && ` · ${event.time}`}
                    </p>
                  )}
                </div>

                <p className="font-display text-3xl font-light text-m-ink mt-3 tracking-tight">
                  <span className="font-mono-nums">{stats.total}</span>
                </p>
                <p className="text-xs text-m-ink-3">invited</p>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="h-1 bg-m-bg-sunk rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: ec.color,
                      }}
                    />
                  </div>
                  <p className="font-mono-nums text-[10px] text-m-ink-4 mt-1">
                    {stats.delivered} delivered · {stats.sent} sent · {stats.notYet} pending
                  </p>
                </div>

                {event.venue && (
                  <p className="text-[10px] text-m-ink-4 mt-2 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {event.venue}
                  </p>
                )}

                <p className="text-xs text-m-accent-ink mt-3 flex items-center gap-1">
                  Open <ArrowRight className="w-3 h-3" />
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Two-column footer: Quick actions */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          {/* Recent activity placeholder */}
          <div>
            <p className="eyebrow mb-2">Recent activity</p>
            {wedding.guests.length === 0 ? (
              <div className="bg-m-bg-elev border border-m-line rounded-xl p-6 text-center">
                <p className="text-sm text-m-ink-3">No activity yet. Add some guests to get started.</p>
              </div>
            ) : (
              <div className="bg-m-bg-elev border border-m-line rounded-xl p-4 space-y-3">
                {wedding.guests.slice(-5).reverse().map((guest) => (
                  <div key={guest.id} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-m-ok" />
                    <span className="text-m-ink">{guest.name}</span>
                    <span className="text-m-ink-3">added to {guest.assignments.length} event(s)</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-2">Quick actions</p>
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-2 border-m-line text-m-ink-2 cursor-pointer h-10"
              onClick={() => setGuestSheetOpen(true)}
            >
              <Plus className="w-4 h-4" />
              Add guest
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 border-m-line text-m-ink-2 cursor-pointer h-10"
              onClick={() => router.push("/guests")}
            >
              <Users className="w-4 h-4" />
              Open master list
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 border-m-line text-m-ink-2 cursor-pointer h-10"
              onClick={() => setImportDialogOpen(true)}
            >
              <Download className="w-4 h-4" />
              Import from CSV
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 border-m-line text-m-ink-4 cursor-not-allowed h-10 opacity-50"
              disabled
            >
              <Send className="w-4 h-4" />
              Pull from Instagram
            </Button>
          </div>
        </div>
      </div>

      <GuestSheet open={guestSheetOpen} onClose={() => setGuestSheetOpen(false)} />
      <EventDialog open={eventDialogOpen} onClose={() => setEventDialogOpen(false)} />
      <ImportDialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)} />
    </div>
  );
}
