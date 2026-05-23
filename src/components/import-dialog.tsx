"use client";

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useWedding } from "@/lib/wedding-context";
import { parseCSV, csvRowsToGuests } from "@/lib/csv";
import { getEventColor } from "@/lib/types";
import { FileSpreadsheet, Camera, Globe, BookUser } from "lucide-react";

interface ImportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ImportDialog({ open, onClose }: ImportDialogProps) {
  const { wedding, addGuest } = useWedding();
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [importCount, setImportCount] = useState<number | null>(null);

  const toggleEvent = (eventId: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    const rows = parseCSV(text);
    const eventsToAssign =
      selectedEvents.length > 0
        ? selectedEvents
        : wedding?.events.map((e) => e.id) || [];
    const guests = csvRowsToGuests(rows, eventsToAssign);

    let count = 0;
    for (const guest of guests) {
      addGuest(guest);
      count++;
    }
    setImportCount(count);
    setTimeout(() => {
      setImportCount(null);
      onClose();
    }, 2400);
  };

  if (!wedding) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md bg-m-bg-elev border-m-line">
        <DialogHeader>
          <DialogTitle className="font-display text-lg text-m-ink">Import guests</DialogTitle>
        </DialogHeader>

        {importCount !== null ? (
          <div className="py-8 text-center">
            <div className="font-display text-4xl font-light text-m-accent">{importCount}</div>
            <p className="text-sm text-m-ink-3 mt-1">guests imported successfully</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <Label className="text-sm text-m-ink-2">Assign imported guests to:</Label>
              <div className="mt-2 space-y-2">
                {wedding.events.map((event) => {
                  const ec = getEventColor(event.colorKey);
                  return (
                    <label
                      key={event.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-m-bg-sunk/50 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedEvents.includes(event.id)}
                        onCheckedChange={() => toggleEvent(event.id)}
                      />
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: ec.color }}
                      />
                      <span className="text-sm text-m-ink">{event.name}</span>
                    </label>
                  );
                })}
              </div>
              <p className="text-xs text-m-ink-4 mt-1">Leave unchecked to assign to all events</p>
            </div>

            <div className="space-y-2">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-12 border-m-line text-m-ink cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <FileSpreadsheet className="w-5 h-5 text-m-ok" />
                <div className="text-left">
                  <div className="text-sm font-medium">Import from CSV / Spreadsheet</div>
                  <div className="text-[10px] text-m-ink-4">.csv file with name, phone, relationship columns</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-12 border-m-line opacity-50 cursor-not-allowed"
                disabled
              >
                <Camera className="w-5 h-5 text-m-ink-4" />
                <div className="text-left">
                  <div className="text-sm font-medium text-m-ink-4">Import from Instagram</div>
                  <div className="text-[10px] text-m-ink-4">Coming soon</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-12 border-m-line opacity-50 cursor-not-allowed"
                disabled
              >
                <Globe className="w-5 h-5 text-m-ink-4" />
                <div className="text-left">
                  <div className="text-sm font-medium text-m-ink-4">Import from Facebook</div>
                  <div className="text-[10px] text-m-ink-4">Coming soon</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-12 border-m-line opacity-50 cursor-not-allowed"
                disabled
              >
                <BookUser className="w-5 h-5 text-m-ink-4" />
                <div className="text-left">
                  <div className="text-sm font-medium text-m-ink-4">Import from Contacts</div>
                  <div className="text-[10px] text-m-ink-4">Coming soon</div>
                </div>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
