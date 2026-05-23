"use client";

import { use } from "react";
import { useWedding } from "@/lib/wedding-context";
import { AppShell } from "@/components/app-shell";
import { EventDetail } from "@/components/event-detail";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { wedding } = useWedding();
  const router = useRouter();

  useEffect(() => {
    if (!wedding) router.replace("/");
  }, [wedding, router]);

  if (!wedding) return null;
  return (
    <AppShell>
      <EventDetail eventId={id} />
    </AppShell>
  );
}
