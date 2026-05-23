"use client";

import { useWedding } from "@/lib/wedding-context";
import { AppShell } from "@/components/app-shell";
import { MasterGuestList } from "@/components/master-guest-list";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function GuestsPage() {
  const { wedding } = useWedding();
  const router = useRouter();

  useEffect(() => {
    if (!wedding) router.replace("/");
  }, [wedding, router]);

  if (!wedding) return null;
  return (
    <AppShell>
      <MasterGuestList />
    </AppShell>
  );
}
