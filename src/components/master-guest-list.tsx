"use client";

import { useState, useMemo, useEffect } from "react";
import { useWedding } from "@/lib/wedding-context";
import { Guest, getEventColor, getGuestAssignment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { ImportDialog } from "./import-dialog";
import { Download, MoreHorizontal, Phone, Plus, Search, Send, X } from "lucide-react";

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-8 h-8 rounded-full bg-m-accent-soft text-m-accent-ink flex items-center justify-center text-xs font-medium shrink-0">
      {initials}
    </div>
  );
}

function EventPip({
  eventId,
  guest,
  letter,
  colorKey,
  onCycle,
}: {
  eventId: string;
  guest: Guest;
  letter: string;
  colorKey: string;
  onCycle: () => void;
}) {
  const assignment = getGuestAssignment(guest, eventId);
  const ec = getEventColor(colorKey);
  const isInvited = !!assignment;

  const statusDotColor = !assignment
    ? "transparent"
    : assignment.status === "delivered"
    ? "var(--m-ok)"
    : assignment.status === "sent"
    ? "var(--m-warn)"
    : "var(--m-ink-4)";

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onCycle();
      }}
      className="relative w-7 h-7 rounded flex items-center justify-center text-[10px] font-semibold transition-colors cursor-pointer"
      style={
        isInvited
          ? { backgroundColor: ec.soft, color: ec.color }
          : { border: "1.5px dashed var(--m-line)", color: "var(--m-ink-4)" }
      }
      title={
        isInvited
          ? `${assignment.status === "not_yet" ? "Not sent" : assignment.status === "sent" ? "Sent" : "Delivered"} — click to cycle`
          : "Not invited — click to add"
      }
    >
      {letter}
      {isInvited && (
        <span
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-m-bg-elev"
          style={{ backgroundColor: statusDotColor }}
        />
      )}
    </button>
  );
}

function RelTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-m-bg-sunk text-xs font-medium text-m-ink-2">
      <span className="w-1.5 h-1.5 rounded-full bg-m-accent" />
      {label}
    </span>
  );
}

export function MasterGuestList() {
  const { wedding, cycleStatus, toggleEventAssignment, deleteGuests, bulkMarkSent } = useWedding();
  const [search, setSearch] = useState("");
  const [relationFilter, setRelationFilter] = useState<string>("all");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [guestSheetOpen, setGuestSheetOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey) {
        const active = document.activeElement;
        if (active?.tagName === "INPUT" || active?.tagName === "TEXTAREA") return;
        e.preventDefault();
        document.getElementById("master-search")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!wedding) return null;

  const filtered = useMemo(() => {
    let guests = wedding.guests;

    if (search) {
      const q = search.toLowerCase();
      guests = guests.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.phone?.includes(q) ||
          g.instagram?.toLowerCase().includes(q) ||
          g.relationship?.toLowerCase().includes(q)
      );
    }

    if (relationFilter !== "all") {
      guests = guests.filter((g) => g.relationship === relationFilter);
    }

    if (eventFilter !== "all") {
      guests = guests.filter((g) => g.assignments.some((a) => a.eventId === eventFilter));
    }

    if (statusFilter !== "all") {
      guests = guests.filter((g) =>
        g.assignments.some((a) => a.status === statusFilter)
      );
    }

    return guests;
  }, [wedding.guests, search, relationFilter, eventFilter, statusFilter]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((g) => g.id)));
    }
  };

  const handlePipClick = (guestId: string, eventId: string) => {
    const guest = wedding.guests.find((g) => g.id === guestId);
    if (!guest) return;
    const isInvited = guest.assignments.some((a) => a.eventId === eventId);
    if (isInvited) {
      cycleStatus(guestId, eventId);
    } else {
      toggleEventAssignment(guestId, eventId);
    }
  };

  const uniqueRelationships = Array.from(
    new Set(wedding.guests.map((g) => g.relationship).filter(Boolean))
  ) as string[];

  return (
    <div className="p-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="eyebrow mb-1">Master list</p>
          <h1 className="font-display text-3xl font-light text-m-ink tracking-tight">
            All <em className="text-m-accent-ink">guests</em>
          </h1>
          <p className="text-sm text-m-ink-3 mt-1">
            <span className="font-mono-nums">{wedding.guests.length}</span> guests across{" "}
            <span className="font-mono-nums">{wedding.events.length}</span> events
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportDialogOpen(true)}
            className="border-m-line text-m-ink-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1" />
            Import
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingGuest(null);
              setGuestSheetOpen(true);
            }}
            className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add guest
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-m-ink-4" />
          <Input
            id="master-search"
            placeholder="Search guests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-12 bg-m-bg-elev border-m-line placeholder:text-m-ink-4"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono-nums text-m-ink-4 bg-m-bg-sunk px-1.5 py-0.5 rounded border border-m-line">
            /
          </kbd>
        </div>
        <Select value={relationFilter} onValueChange={(v) => v && setRelationFilter(v)}>
          <SelectTrigger className="w-[160px] bg-m-bg-elev border-m-line text-sm">
            <SelectValue placeholder="Relationship" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All relationships</SelectItem>
            {uniqueRelationships.map((r) => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={eventFilter} onValueChange={(v) => v && setEventFilter(v)}>
          <SelectTrigger className="w-[140px] bg-m-bg-elev border-m-line text-sm">
            <SelectValue placeholder="Event" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All events</SelectItem>
            {wedding.events.map((e) => (
              <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
          <SelectTrigger className="w-[140px] bg-m-bg-elev border-m-line text-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="not_yet">Not sent</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 mb-3 px-4 py-3 bg-m-ink rounded-lg text-m-bg-elev">
          <span className="text-sm font-medium font-mono-nums">{selected.size} selected</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => bulkMarkSent(Array.from(selected))}
            className="bg-m-bg-elev/20 text-m-bg-elev hover:bg-m-bg-elev/30 cursor-pointer text-xs"
          >
            <Send className="w-3 h-3 mr-1" />
            Mark as sent
          </Button>
          <div className="ml-auto">
            <button
              onClick={() => setSelected(new Set())}
              className="text-sm text-m-bg-elev/60 hover:text-m-bg-elev cursor-pointer flex items-center gap-1"
            >
              Clear <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      {wedding.guests.length === 0 ? (
        <div className="bg-m-bg-elev border border-dashed border-m-line rounded-xl p-12 text-center">
          <p className="text-sm text-m-ink-2 mb-1">No guests yet</p>
          <p className="text-xs text-m-ink-4 mb-4">Add guests manually or import from a spreadsheet</p>
          <div className="flex items-center justify-center gap-3">
            <Button
              onClick={() => setGuestSheetOpen(true)}
              className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-1" /> Add guest
            </Button>
            <Button
              variant="outline"
              onClick={() => setImportDialogOpen(true)}
              className="border-m-line text-m-ink-2 cursor-pointer"
            >
              <Download className="w-4 h-4 mr-1" /> Import CSV
            </Button>
          </div>
        </div>
      ) : (
        <div className="bg-m-bg-elev border border-m-line rounded-xl overflow-hidden" style={{ boxShadow: "var(--shadow-1)" }}>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-m-bg-sunk/50 border-b border-m-line">
                  <TableHead className="w-10 px-3">
                    <Checkbox
                      checked={filtered.length > 0 && selected.size === filtered.length}
                      onCheckedChange={toggleAll}
                    />
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Name</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Contact</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Relationship</TableHead>
                  <TableHead className="text-xs font-semibold text-m-ink-2 uppercase tracking-wider">Events</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-sm text-m-ink-3">
                      No guests match. Try a different search term or clear filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((guest) => (
                    <TableRow
                      key={guest.id}
                      className="group hover:bg-m-bg-sunk/30 cursor-pointer border-b border-m-line-2"
                      onClick={() => {
                        setEditingGuest(guest);
                        setGuestSheetOpen(true);
                      }}
                    >
                      <TableCell className="px-3" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selected.has(guest.id)}
                          onCheckedChange={() => toggleSelect(guest.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={guest.name} />
                          <div>
                            <span className="text-sm font-medium text-m-ink">{guest.name}</span>
                            {guest.note && (
                              <p className="font-mono-nums text-[10px] text-m-ink-4 mt-0.5 truncate max-w-[200px]">
                                {guest.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          {guest.phone && (
                            <p className="flex items-center gap-1.5 text-xs text-m-ink-2">
                              <Phone className="w-3 h-3 text-m-ink-4" />
                              <span className="font-mono-nums">{guest.phone}</span>
                            </p>
                          )}
                          {guest.instagram && (
                            <p className="flex items-center gap-1.5 text-xs text-m-ink-2">
                              <span className="text-m-ink-4">@</span>
                              {guest.instagram}
                            </p>
                          )}
                          {!guest.phone && !guest.instagram && (
                            <span className="text-xs text-m-ink-4">—</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {guest.relationship ? (
                          <RelTag label={guest.relationship} />
                        ) : (
                          <span className="text-xs text-m-ink-4">—</span>
                        )}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1">
                          {wedding.events.map((event) => {
                            const ec = getEventColor(event.colorKey);
                            return (
                              <EventPip
                                key={event.id}
                                eventId={event.id}
                                guest={guest}
                                letter={ec.letter}
                                colorKey={event.colorKey}
                                onCycle={() => handlePipClick(guest.id, event.id)}
                              />
                            );
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <MoreHorizontal className="w-4 h-4 text-m-ink-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-m-line-2 flex items-center justify-between">
              <span className="font-mono-nums text-[10px] text-m-ink-4">
                Showing {filtered.length} of {wedding.guests.length}
              </span>
              <div className="flex items-center gap-4 font-mono-nums text-[10px] text-m-ink-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-m-ok" /> Delivered
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-m-warn" /> Sent
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-m-ink-4" /> Not sent
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <GuestSheet
        open={guestSheetOpen}
        onClose={() => {
          setGuestSheetOpen(false);
          setEditingGuest(null);
        }}
        guest={editingGuest}
      />
      <ImportDialog open={importDialogOpen} onClose={() => setImportDialogOpen(false)} />
    </div>
  );
}
