"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useWedding } from "@/lib/wedding-context";
import { Guest, InviteStatus, getEventColor, getGuestAssignment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GuestSheet } from "./guest-sheet";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MapPin,
  Plus,
  Search,
  Send,
  Share2,
  Trash2,
  Users,
} from "lucide-react";

interface EventDetailProps {
  eventId: string;
}

export function EventDetail({ eventId }: EventDetailProps) {
  const router = useRouter();
  const { wedding, getEventGuests, getEventStats, setStatus, toggleEventAssignment, bulkMarkSent } =
    useWedding();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [guestSheetOpen, setGuestSheetOpen] = useState(false);

  if (!wedding) return null;

  const event = wedding.events.find((e) => e.id === eventId);
  if (!event) {
    return (
      <div className="p-8 text-center">
        <p className="text-m-ink-3">Event not found</p>
        <Button variant="outline" onClick={() => router.push("/")} className="mt-3 border-m-line cursor-pointer">
          Back to overview
        </Button>
      </div>
    );
  }

  const ec = getEventColor(event.colorKey);
  const guests = getEventGuests(eventId);
  const stats = getEventStats(eventId);
  const isComplete = stats.total > 0 && stats.notYet === 0;
  const progress = stats.total > 0 ? ((stats.delivered + stats.sent) / stats.total) * 100 : 0;
  const deliveredPct = stats.total > 0 ? Math.round((stats.delivered / stats.total) * 100) : 0;

  const filtered = useMemo(() => {
    let list = guests;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((g) => g.name.toLowerCase().includes(q) || g.phone?.includes(q));
    }
    if (statusFilter !== "all") {
      list = list.filter((g) => {
        const a = getGuestAssignment(g, eventId);
        return a?.status === statusFilter;
      });
    }
    return list;
  }, [guests, search, statusFilter, eventId]);

  const statusCounts = {
    all: guests.length,
    not_yet: stats.notYet,
    sent: stats.sent,
    delivered: stats.delivered,
  };

  return (
    <div className="p-8 max-w-5xl">
      {/* Breadcrumb */}
      <button
        onClick={() => router.push("/")}
        className="flex items-center gap-1.5 text-sm text-m-ink-3 hover:text-m-ink-2 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        All events / {event.name}
      </button>

      {/* Event hero card */}
      <div className="bg-m-bg-elev border border-m-line rounded-xl overflow-hidden mb-6" style={{ boxShadow: "var(--shadow-1)" }}>
        {/* Top 3-column header */}
        <div className="grid grid-cols-3">
          {/* Title block */}
          <div className="p-6" style={{ backgroundColor: ec.soft }}>
            {event.date && (
              <p className="eyebrow mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(event.date).toLocaleDateString("en-PK", { weekday: "long" })}
                {event.time && ` · ${event.time}`}
              </p>
            )}
            <h1 className="font-display text-3xl font-light tracking-tight" style={{ color: ec.color }}>
              {event.name}
            </h1>
            {event.date && (
              <p className="font-mono-nums text-xs text-m-ink-3 mt-2">
                {new Date(event.date).toLocaleDateString("en-PK", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            )}
            {event.venue && (
              <p className="font-mono-nums text-xs text-m-ink-3 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {event.venue}
              </p>
            )}
          </div>

          {/* Headcount */}
          <div className="p-6 flex flex-col justify-center border-l border-m-line">
            <p className="eyebrow mb-1">Confirmed headcount</p>
            <p className="font-display text-4xl font-light text-m-ink tracking-tight">
              <span className="font-mono-nums">{stats.total}</span>
            </p>
            <p className="text-sm text-m-ink-3 mt-1">guests invited</p>
            <p className="font-mono-nums text-[10px] text-m-ink-4 mt-2">
              The number to share with the caterer.
            </p>
          </div>

          {/* Invite status */}
          <div className="p-6 flex flex-col justify-center border-l border-m-line">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Invitations sent</p>
              <span className="font-mono-nums text-sm font-medium text-m-ink">{deliveredPct}%</span>
            </div>
            <div className="h-2 bg-m-bg-sunk rounded-full overflow-hidden mt-2">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, backgroundColor: ec.color }}
              />
            </div>
            {isComplete ? (
              <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-m-ok">
                <Check className="w-3.5 h-3.5" /> Guest list complete
              </span>
            ) : (
              <p className="font-mono-nums text-xs text-m-ink-3 mt-3">
                {stats.notYet} invitation{stats.notYet !== 1 ? "s" : ""} still to send
              </p>
            )}
          </div>
        </div>

        {/* Breakdown strip */}
        <div className="grid grid-cols-3 bg-m-bg-sunk border-t border-m-line divide-x divide-m-line">
          {[
            { label: "Delivered", count: stats.delivered, dot: "bg-m-ok" },
            { label: "Sent, not yet confirmed", count: stats.sent, dot: "bg-m-warn" },
            { label: "Still to send", count: stats.notYet, dot: "bg-m-ink-4" },
          ].map((item) => (
            <div key={item.label} className="px-6 py-3 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${item.dot}`} />
              <span className="text-xs text-m-ink-3">{item.label}</span>
              <span className="font-mono-nums text-sm font-medium text-m-ink ml-auto">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-m-ink-4" />
          <Input
            placeholder="Search guests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-m-bg-elev border-m-line placeholder:text-m-ink-4"
          />
        </div>

        {/* Segmented filter */}
        <div className="flex bg-m-bg-elev border border-m-line rounded-lg overflow-hidden">
          {(["all", "not_yet", "sent", "delivered"] as const).map((key) => {
            const labels: Record<string, string> = { all: "All", not_yet: "Pending", sent: "Sent", delivered: "Delivered" };
            return (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === key
                    ? "bg-m-ink text-m-bg-elev"
                    : "text-m-ink-3 hover:text-m-ink hover:bg-m-bg-sunk/50"
                }`}
              >
                {labels[key]}
                <span className="font-mono-nums ml-1 opacity-60">{statusCounts[key]}</span>
              </button>
            );
          })}
        </div>

        <Button
          size="sm"
          onClick={() => setGuestSheetOpen(true)}
          className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 mr-1" />
          Add to {event.name}
        </Button>
      </div>

      {/* Table */}
      {guests.length === 0 ? (
        <div className="bg-m-bg-elev border border-dashed border-m-line rounded-xl p-12 text-center">
          <Users className="w-8 h-8 text-m-ink-4 mx-auto mb-2" />
          <p className="text-sm text-m-ink-2 mb-1">No guests for {event.name} yet</p>
          <p className="text-xs text-m-ink-4 mb-4">Add guests to this event</p>
          <Button
            onClick={() => setGuestSheetOpen(true)}
            className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1" /> Add guest to {event.name}
          </Button>
        </div>
      ) : (
        <div className="bg-m-bg-elev border border-m-line rounded-xl overflow-hidden" style={{ boxShadow: "var(--shadow-1)" }}>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-m-bg-sunk/50 border-b border-m-line">
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Guest</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Relationship</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Contact</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider text-center">Invite status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-sm text-m-ink-3">
                      No guests in this view. Adjust filters or add a guest.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((guest) => {
                    const assignment = getGuestAssignment(guest, eventId);
                    return (
                      <TableRow key={guest.id} className="group hover:bg-m-bg-sunk/30 border-b border-m-line-2">
                        <TableCell>
                          <span className="text-sm font-medium text-m-ink">{guest.name}</span>
                        </TableCell>
                        <TableCell>
                          {guest.relationship ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-m-bg-sunk text-xs font-medium text-m-ink-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-m-accent" />
                              {guest.relationship}
                            </span>
                          ) : (
                            <span className="text-xs text-m-ink-4">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="font-mono-nums text-xs text-m-ink-2">
                            {guest.phone || guest.instagram || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Select
                            value={assignment?.status || "not_yet"}
                            onValueChange={(v) => v && setStatus(guest.id, eventId, v as InviteStatus)}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs mx-auto bg-m-bg border-m-line">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="not_yet">Not sent</SelectItem>
                              <SelectItem value="sent">Invitation sent</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => toggleEventAssignment(guest.id, eventId)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-m-bg-sunk rounded text-m-ink-4 hover:text-m-bad transition-all cursor-pointer"
                            title="Remove from this event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-m-line-2 font-mono-nums text-[10px] text-m-ink-4">
              Showing {filtered.length} of {guests.length} guests for {event.name}
            </div>
          )}
        </div>
      )}

      {/* Handoff banner */}
      {guests.length > 0 && (
        <div className="mt-6 bg-m-bg-sunk border border-m-line rounded-xl p-5 flex items-center justify-between">
          <p className="text-sm text-m-ink-3">
            You can hand this view to whoever&apos;s running {event.name} — they only see this guest list, not the rest of the wedding.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="border-m-line text-m-ink-2 cursor-pointer shrink-0 ml-4"
            disabled
          >
            <Share2 className="w-3.5 h-3.5 mr-1" />
            Share view
          </Button>
        </div>
      )}

      <GuestSheet
        open={guestSheetOpen}
        onClose={() => setGuestSheetOpen(false)}
        preselectedEventId={eventId}
      />
    </div>
  );
}
