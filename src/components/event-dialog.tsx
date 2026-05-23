"use client";

import { useState, useEffect } from "react";
import { v4 as uuid } from "uuid";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWedding } from "@/lib/wedding-context";
import { WeddingEvent } from "@/lib/types";

interface EventDialogProps {
  open: boolean;
  onClose: () => void;
  event?: WeddingEvent | null;
}

export function EventDialog({ open, onClose, event }: EventDialogProps) {
  const { wedding, addEvent, updateEvent } = useWedding();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");

  useEffect(() => {
    if (event) {
      setName(event.name);
      setDate(event.date || "");
      setTime(event.time || "");
      setVenue(event.venue || "");
    } else {
      setName("");
      setDate("");
      setTime("");
      setVenue("");
    }
  }, [event, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const eventData: WeddingEvent = {
      id: event?.id || uuid(),
      name: name.trim(),
      colorKey: event?.colorKey || name.trim().toLowerCase(),
      date: date || undefined,
      time: time || undefined,
      venue: venue.trim() || undefined,
      sortOrder: event?.sortOrder ?? (wedding?.events.length ?? 0),
    };

    if (event) {
      updateEvent(eventData);
    } else {
      addEvent(eventData);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md bg-m-bg-elev border-m-line">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-m-ink">
            {event ? "Edit event" : "Add event"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-sm text-m-ink-2">Event name *</Label>
            <Input
              placeholder="e.g. Mehndi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 bg-m-bg border-m-line placeholder:text-m-ink-4"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm text-m-ink-2">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 bg-m-bg border-m-line"
              />
            </div>
            <div>
              <Label className="text-sm text-m-ink-2">Time</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 bg-m-bg border-m-line"
              />
            </div>
          </div>
          <div>
            <Label className="text-sm text-m-ink-2">Venue</Label>
            <Input
              placeholder="e.g. Pearl Continental, Lahore"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="mt-1.5 bg-m-bg border-m-line placeholder:text-m-ink-4"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-m-line text-m-ink-2 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
            >
              {event ? "Save changes" : "Add event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
