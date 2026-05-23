"use client";

import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useWedding } from "@/lib/wedding-context";
import { SUGGESTED_EVENTS, DEFAULT_RELATIONSHIPS, Wedding, WeddingEvent } from "@/lib/types";
import { Check, Plus, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

type Step = 1 | 2 | 3;

export function WeddingSetup() {
  const { setWedding } = useWedding();
  const [step, setStep] = useState<Step>(1);
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<
    { name: string; colorKey: string; date: string; time: string; venue: string; checked: boolean }[]
  >(
    SUGGESTED_EVENTS.map((e, i) => ({
      ...e,
      date: "",
      time: "",
      venue: "",
      checked: i < 3,
    }))
  );
  const [customEventName, setCustomEventName] = useState("");

  const toggleEvent = (idx: number) => {
    setSelectedEvents((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, checked: !e.checked } : e))
    );
  };

  const updateEventField = (idx: number, field: string, value: string) => {
    setSelectedEvents((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    );
  };

  const addCustomEvent = () => {
    const trimmed = customEventName.trim();
    if (!trimmed) return;
    setSelectedEvents((prev) => [
      ...prev,
      { name: trimmed, colorKey: trimmed.toLowerCase(), date: "", time: "", venue: "", checked: true },
    ]);
    setCustomEventName("");
  };

  const checkedEvents = selectedEvents.filter((e) => e.checked);

  const handleCreate = () => {
    const events: WeddingEvent[] = checkedEvents.map((e, i) => ({
      id: uuid(),
      name: e.name,
      colorKey: e.colorKey,
      date: e.date || undefined,
      time: e.time || undefined,
      venue: e.venue || undefined,
      sortOrder: i,
    }));

    const wedding: Wedding = {
      id: uuid(),
      partner1: name1.trim(),
      partner2: name2.trim(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      events,
      guests: [],
      relationships: [...DEFAULT_RELATIONSHIPS],
      createdAt: new Date().toISOString(),
    };

    setWedding(wedding);
  };

  const canProceedStep1 = name1.trim() && name2.trim();
  const canProceedStep2 = checkedEvents.length > 0;

  return (
    <div className="min-h-screen bg-m-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-m-line px-8 py-4 flex items-center justify-between bg-m-bg-elev">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-m-accent" />
          <span className="font-display text-lg font-semibold text-m-ink tracking-tight">Mehmaan</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                  s < step
                    ? "bg-m-ink text-m-bg-elev"
                    : s === step
                    ? "bg-m-ink text-m-bg-elev"
                    : "bg-m-bg-sunk text-m-ink-3"
                }`}
              >
                {s < step ? <Check className="w-3 h-3" /> : s}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-xl">
          {/* Step 1 — The couple */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <p className="eyebrow mb-2">Step 1</p>
                <h1 className="font-display text-3xl font-light text-m-ink tracking-tight">
                  The <em className="text-m-accent-ink">couple</em>
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="First partner's name"
                    value={name1}
                    onChange={(e) => setName1(e.target.value)}
                    className="h-14 text-xl font-display bg-m-bg-elev border-m-line placeholder:text-m-ink-4"
                    autoFocus
                  />
                </div>
                <span className="font-display text-4xl italic text-m-accent font-light">&amp;</span>
                <div className="flex-1">
                  <Input
                    placeholder="Second partner's name"
                    value={name2}
                    onChange={(e) => setName2(e.target.value)}
                    className="h-14 text-xl font-display bg-m-bg-elev border-m-line placeholder:text-m-ink-4"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-m-ink-2">First event</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 bg-m-bg-elev border-m-line"
                  />
                </div>
                <div>
                  <Label className="text-sm text-m-ink-2">Last event</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1.5 bg-m-bg-elev border-m-line"
                  />
                </div>
              </div>

              <p className="text-sm text-m-ink-3">
                You can edit any of this later. Nothing here is final.
              </p>

              <div className="flex justify-end">
                <Button
                  onClick={() => setStep(2)}
                  disabled={!canProceedStep1}
                  className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2 — Events */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="eyebrow mb-2">Step 2</p>
                <h1 className="font-display text-3xl font-light text-m-ink tracking-tight">
                  Which <em className="text-m-accent-ink">events</em>?
                </h1>
              </div>

              <div className="space-y-2">
                {selectedEvents.map((event, idx) => (
                  <div
                    key={idx}
                    className="bg-m-bg-elev border border-m-line rounded-lg overflow-hidden"
                  >
                    <label className="flex items-center gap-3 p-4 cursor-pointer hover:bg-m-bg-sunk/50 transition-colors">
                      <Checkbox
                        checked={event.checked}
                        onCheckedChange={() => toggleEvent(idx)}
                      />
                      <span className="text-sm font-medium text-m-ink">{event.name}</span>
                    </label>
                    {event.checked && (
                      <div className="px-4 pb-4 pt-0 grid grid-cols-3 gap-3 border-t border-m-line-2">
                        <div>
                          <Label className="text-xs text-m-ink-3">Date</Label>
                          <Input
                            type="date"
                            value={event.date}
                            onChange={(e) => updateEventField(idx, "date", e.target.value)}
                            className="mt-1 h-8 text-sm bg-m-bg border-m-line"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-m-ink-3">Time</Label>
                          <Input
                            type="time"
                            value={event.time}
                            onChange={(e) => updateEventField(idx, "time", e.target.value)}
                            className="mt-1 h-8 text-sm bg-m-bg border-m-line"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-m-ink-3">Venue</Label>
                          <Input
                            placeholder="Venue name"
                            value={event.venue}
                            onChange={(e) => updateEventField(idx, "venue", e.target.value)}
                            className="mt-1 h-8 text-sm bg-m-bg border-m-line placeholder:text-m-ink-4"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Custom event name"
                  value={customEventName}
                  onChange={(e) => setCustomEventName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomEvent();
                    }
                  }}
                  className="flex-1 bg-m-bg-elev border-m-line placeholder:text-m-ink-4"
                />
                <Button
                  variant="outline"
                  onClick={addCustomEvent}
                  disabled={!customEventName.trim()}
                  className="border-m-line text-m-ink-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="text-m-ink-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!canProceedStep2}
                  className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3 — Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <p className="eyebrow mb-2">Step 3</p>
                <h1 className="font-display text-3xl font-light text-m-ink tracking-tight">
                  Looks <em className="text-m-accent-ink">good</em>?
                </h1>
              </div>

              {/* Couple card */}
              <div className="bg-m-accent-soft border border-m-line rounded-xl p-6">
                <p className="eyebrow mb-1">The wedding of</p>
                <h2 className="font-display text-2xl font-light text-m-ink tracking-tight">
                  {name1} <em className="text-m-accent-ink">&amp;</em> {name2}
                </h2>
                {(startDate || endDate) && (
                  <p className="font-mono-nums text-xs text-m-ink-3 mt-2">
                    {startDate && new Date(startDate).toLocaleDateString("en-PK", { month: "long", day: "numeric", year: "numeric" })}
                    {startDate && endDate && " — "}
                    {endDate && new Date(endDate).toLocaleDateString("en-PK", { month: "long", day: "numeric", year: "numeric" })}
                  </p>
                )}
              </div>

              {/* Events card */}
              <div className="bg-m-bg-elev border border-m-line rounded-xl p-6">
                <p className="eyebrow mb-3">Events</p>
                <div className="space-y-3">
                  {checkedEvents.map((event, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-m-ok/20 flex items-center justify-center">
                        <Check className="w-3 h-3 text-m-ok" />
                      </div>
                      <span className="text-sm font-medium text-m-ink">{event.name}</span>
                      {event.date && (
                        <span className="font-mono-nums text-xs text-m-ink-3">
                          {new Date(event.date).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}
                        </span>
                      )}
                      {event.venue && (
                        <span className="text-xs text-m-ink-4">{event.venue}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep(2)}
                  className="text-m-ink-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleCreate}
                  className="bg-m-ink text-m-bg-elev hover:bg-m-ink/90 cursor-pointer"
                  size="lg"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create wedding
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
