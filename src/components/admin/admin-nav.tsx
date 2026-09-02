"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  CalendarClock,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Scissors,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Portal navigation, grouped.
 *
 * Nine flat links is a list to be scanned every time. Two groups — what
 * customers send in, and what the site says — is a shape you learn once.
 *
 * Icons are assembled in this file rather than passed in: a server component
 * cannot hand an array of client components across the boundary, it arrives
 * as `undefined`.
 */
const GROUPS = [
  {
    label: null,
    links: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Incoming",
    links: [
      { href: "/admin/orders", label: "Orders", icon: Receipt },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarClock },
      { href: "/admin/messages", label: "Messages", icon: MessageSquare },
    ],
  },
  {
    label: "Catalogue",
    links: [
      { href: "/admin/products", label: "Products", icon: Boxes },
      { href: "/admin/services", label: "Services", icon: Scissors },
      { href: "/admin/team", label: "Team", icon: Users },
      { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin sections" className="flex flex-col gap-6">
      {GROUPS.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-1">
          {group.label ? (
            <h2 className="mb-1 px-3 text-[0.6875rem] font-semibold tracking-wider text-subtle uppercase">
              {group.label}
            </h2>
          ) : null}

          {group.links.map((link) => {
            // `/admin` would otherwise light up on every child route.
            const active =
              "exact" in link && link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors duration-(--duration-fast)",
                  active
                    ? "bg-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <link.icon
                  className={cn("size-4", active ? "text-primary" : "text-subtle")}
                  strokeWidth={1.75}
                  aria-hidden
                />
                {link.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
