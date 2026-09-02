import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { AdminScope } from "@/components/admin/admin-scope";
import { AdminLoginForm } from "@/components/forms/admin-login-form";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  // Only ever redirect within this app. An open redirect on a login page hands
  // a phisher a link that genuinely starts on the salon's own domain.
  const destination = next?.startsWith("/admin") ? next : "/admin";

  return (
    <div
      data-surface="admin"
      className="grid min-h-dvh place-items-center bg-background px-6 py-16"
    >
      <AdminScope />

      <main className="w-full max-w-sm">
        <div className="rounded-lg border border-border bg-card p-8 shadow-card">
          <Logo variant="wordmark" className="h-5" label="Artistry" />

          <h1 className="mt-7 text-xl font-semibold tracking-tight">Staff sign in</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Manage the catalogue, orders and bookings.
          </p>

          <div className="mt-7">
            <AdminLoginForm next={destination} />
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-subtle">
          <ShieldCheck className="size-3.5" strokeWidth={1.75} aria-hidden />
          Accounts are created by the salon. There is no sign-up.
        </p>
      </main>
    </div>
  );
}
