"use client";

import { useWedding } from "@/lib/wedding-context";
import { WeddingSetup } from "@/components/wedding-setup";
import { AppShell } from "@/components/app-shell";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  const { wedding } = useWedding();

  if (!wedding) return <WeddingSetup />;
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}
