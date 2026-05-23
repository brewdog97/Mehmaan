"use client";

import { usePathname, useRouter } from "next/navigation";
import { useWedding } from "@/lib/wedding-context";
import { getEventColor } from "@/lib/types";
import { Home, Users, Calendar, Settings, Sparkles } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  dotColor?: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { wedding } = useWedding();
  const pathname = usePathname();
  const router = useRouter();

  if (!wedding) return <>{children}</>;

  const navItems: NavItem[] = [
    { label: "Overview", href: "/", icon: <Home className="w-4 h-4" /> },
    { label: "All guests", href: "/guests", icon: <Users className="w-4 h-4" /> },
  ];

  const eventItems: NavItem[] = wedding.events.map((event) => {
    const ec = getEventColor(event.colorKey);
    return {
      label: event.name,
      href: `/event/${event.id}`,
      icon: <Calendar className="w-4 h-4" />,
      dotColor: ec.color,
    };
  });

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen bg-m-bg">
      {/* Sidebar */}
      <aside className="w-[240px] border-r border-m-line bg-m-bg-elev flex flex-col shrink-0 sticky top-0 h-screen">
        {/* Couple block */}
        <div className="p-4 bg-m-accent-soft border-b border-m-line">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-m-accent" />
            <span className="eyebrow">Mehmaan</span>
          </div>
          <h2 className="font-display text-base font-medium text-m-ink tracking-tight leading-tight">
            {wedding.partner1} <em className="text-m-accent-ink">&amp;</em> {wedding.partner2}
          </h2>
          {wedding.startDate && (
            <p className="font-mono-nums text-[10px] text-m-ink-3 mt-1">
              {new Date(wedding.startDate).toLocaleDateString("en-PK", { month: "short", day: "numeric" })}
              {wedding.endDate && ` — ${new Date(wedding.endDate).toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}`}
            </p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                isActive(item.href)
                  ? "bg-m-bg-sunk text-m-ink font-medium"
                  : "text-m-ink-2 hover:bg-m-bg-sunk/50 hover:text-m-ink"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}

          <div className="pt-3 pb-1">
            <p className="eyebrow px-3 mb-2">Events</p>
          </div>
          {eventItems.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                isActive(item.href)
                  ? "bg-m-bg-sunk text-m-ink font-medium"
                  : "text-m-ink-2 hover:bg-m-bg-sunk/50 hover:text-m-ink"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.dotColor }}
              />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-m-line">
          <button
            onClick={() => {}}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-m-ink-3 hover:bg-m-bg-sunk/50 hover:text-m-ink-2 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            Setup
          </button>
          <p className="px-3 mt-2 font-mono-nums text-[10px] text-m-ink-4">v0.1 prototype</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
