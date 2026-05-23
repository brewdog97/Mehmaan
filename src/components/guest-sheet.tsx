"use client";

import { useState, useEffect } from "react";
import { v4 as uuid } from "uuid";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWedding } from "@/lib/wedding-context";
import { Guest, InviteStatus, GuestEventAssignment, getEventColor } from "@/lib/types";
import { Phone, Plus, Trash2, X } from "lucide-react";

interface GuestSheetProps {
  open: boolean;
  onClose: () => void;
  guest?: Guest | null;
  preselectedEventId?: string;
}

export function GuestSheet({ open, onClose, guest, preselectedEventId }: GuestSheetProps) {
  const { wedding, addGuest, updateGuest, deleteGuest, addRelationshipTag } = useWedding();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [relationship, setRelationship] = useState("");
  const [note, setNote] = useState("");
  const [assignments, setAssignments] = useState<GuestEventAssignment[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [showCustomTag, setShowCustomTag] = useState(false);

  useEffect(() => {
    if (!open || !wedding) return;
    if (guest) {
      setName(guest.name);
      setPhone(guest.phone || "");
      setInstagram(guest.instagram || "");
      setRelationship(guest.relationship || "");
      setNote(guest.note || "");
      setAssignments([...guest.assignments]);
    } else {
      setName("");
      setPhone("");
      setInstagram("");
      setRelationship("");
      setNote("");
      const defaultAssignments = preselectedEventId
        ? [{ eventId: preselectedEventId, status: "not_yet" as InviteStatus }]
        : wedding.events.map((e) => ({ eventId: e.id, status: "not_yet" as InviteStatus }));
      setAssignments(defaultAssignments);
    }
    setCustomTag("");
    setShowCustomTag(false);
  }, [guest, open, preselectedEventId, wedding]);

  const toggleAssignment = (eventId: string) => {
    setAssignments((prev) => {
      const exists = prev.find((a) => a.eventId === eventId);
      if (exists) return prev.filter((a) => a.eventId !== eventId);
      return [...prev, { eventId, status: "not_yet" as InviteStatus }];
    });
  };

  const setAssignmentStatus = (eventId: string, status: InviteStatus) => {
    setAssignments((prev) =>
      prev.map((a) => (a.eventId === eventId ? { ...a, status } : a))
    );
  };

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim();
    if (trimmed) {
      addRelationshipTag(trimmed);
      setRelationship(trimmed);
      setCustomTag("");
      setShowCustomTag(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const guestData: Guest = {
      id: guest?.id || uuid(),
      name: name.trim(),
      phone: phone.trim() || undefined,
      instagram: instagram.trim() || undefined,
      relationship: relationship || undefined,
      note: note.trim() || undefined,
      assignments,
      createdAt: guest?.createdAt || new Date().toISOString(),
    };

    if (guest) {
      updateGuest(guestData);
    } else {
      addGuest(guestData);
    }
    onClose();
  };

  const handleDelete = () => {
    if (guest) {
      deleteGuest(guest.id);
      onClose();
    }
  };

  if (!wedding) return null;

  const allRelationships = wedding.relationships;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-[420px] sm:max-w-[420px] bg-m-bg-elev border-m-line p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-m-line">
          <SheetTitle className="font-display text-lg font-medium text-m-ink">
            {guest ? "Edit guest" : "Add guest"}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Name */}
          <div>
            <Label className="text-sm text-m-ink-2">Full name *</Label>
            <Input
              placeholder="Guest name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 bg-m-bg border-m-line placeholder:text-m-ink-4"
              autoFocus
            />
          </div>

          {/* Contact row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm text-m-ink-2">Phone</Label>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-m-ink-4" />
                <Input
                  placeholder="+92 300 1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-9 bg-m-bg border-m-line placeholder:text-m-ink-4"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm text-m-ink-2">Instagram</Label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-m-ink-4 text-sm">@</span>
                <Input
                  placeholder="username"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="pl-8 bg-m-bg border-m-line placeholder:text-m-ink-4"
                />
              </div>
            </div>
          </div>

          {/* Relationship chips */}
          <div>
            <Label className="text-sm text-m-ink-2">Relationship</Label>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {allRelationships.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setRelationship(relationship === tag ? "" : tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    relationship === tag
                      ? "bg-m-ink text-m-bg-elev"
                      : "bg-m-bg-sunk text-m-ink-2 hover:bg-m-line"
                  }`}
                >
                  {tag}
                </button>
              ))}
              {!showCustomTag ? (
                <button
                  type="button"
                  onClick={() => setShowCustomTag(true)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-m-bg-sunk text-m-ink-3 hover:bg-m-line transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add custom
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Input
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    placeholder="Tag name"
                    className="h-7 text-xs w-28 bg-m-bg border-m-line"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddCustomTag}
                    className="h-7 text-xs bg-m-ink text-m-bg-elev cursor-pointer"
                  >
                    Add
                  </Button>
                  <button
                    type="button"
                    onClick={() => setShowCustomTag(false)}
                    className="text-m-ink-4 hover:text-m-ink-2 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Event toggles */}
          <div>
            <Label className="text-sm text-m-ink-2">Events invited to</Label>
            <div className="mt-2 space-y-2">
              {wedding.events.map((event) => {
                const ec = getEventColor(event.colorKey);
                const assignment = assignments.find((a) => a.eventId === event.id);
                const isAssigned = !!assignment;

                return (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-m-line bg-m-bg hover:bg-m-bg-sunk/50 transition-colors"
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                      <Checkbox
                        checked={isAssigned}
                        onCheckedChange={() => toggleAssignment(event.id)}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: ec.color }}
                      />
                      <div>
                        <span className="text-sm font-medium text-m-ink">{event.name}</span>
                        {event.date && (
                          <span className="font-mono-nums text-[10px] text-m-ink-3 ml-2">
                            {new Date(event.date).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}
                          </span>
                        )}
                      </div>
                    </label>
                    {isAssigned && (
                      <Select
                        value={assignment.status}
                        onValueChange={(v) => v && setAssignmentStatus(event.id, v as InviteStatus)}
                      >
                        <SelectTrigger className="w-[130px] h-7 text-xs bg-m-bg border-m-line">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not_yet">Not sent</SelectItem>
                          <SelectItem value="sent">Invitation sent</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note */}
          <div>
            <Label className="text-sm text-m-ink-2">Note</Label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Father's college friend · dietary: vegetarian"
              className="mt-1.5 w-full h-20 px-3 py-2 bg-m-bg border border-m-line rounded-md text-sm placeholder:text-m-ink-4 resize-none focus:outline-none focus:ring-2 focus:ring-m-accent/30"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-m-line flex items-center">
          {guest && (
            <button
              type="button"
              onClick={handleDelete}
              className="text-sm text-m-bad hover:underline cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete guest
            </button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-m-line text-m-ink-2 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!name.trim()}
              className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
            >
              {guest
                ? "Save changes"
                : `Add guest to ${assignments.length} event(s)`}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
