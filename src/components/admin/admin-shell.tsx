import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";

import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { signOutAdmin } from "@/features/admin/auth-actions";

/**
 * Sidebar chrome for every signed-in admin page.
 *
 * `data-surface="admin"` is what swaps the whole token layer — cool neutrals,
 * a blue accent, the body sans in place of the display serif, tighter radii.
 * It sits on the outermost element so portalled overlays (Select, dropdowns,
 * dialogs) that escape to `document.body` are handled by `<AdminScope>`,
 * the same trick `<BrandScope>` plays for the storefronts.
 *
 * The sidebar is sticky and scrolls independently: an order list is long, and
 * losing the navigation four screens down is how you end up using the back
 * button as navigation.
 */
export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="admin"
      className="flex min-h-dvh flex-col bg-background text-foreground lg:flex-row"
    >
      <aside className="flex shrink-0 flex-col gap-6 border-b border-border bg-card p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-1">
          <Link href="/admin" className="inline-flex items-center gap-2">
            <Logo variant="wordmark" className="h-5" label="Artistry admin" />
          </Link>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-wide text-muted-foreground uppercase">
            Staff
          </span>
        </div>

        <AdminNav />

        <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4">
          {/* The way back to the thing they are administering. */}
          <Link
            href="/"
            className="flex items-center gap-2 px-3 text-xs text-muted-foreground underline-offset-4 transition-colors duration-(--duration-fast) hover:text-foreground"
          >
            <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
            View the site
          </Link>

          <div className="flex items-center justify-between gap-2 px-3">
            <p className="truncate text-xs text-subtle" title={email}>
              {email}
            </p>
            <form action={signOutAdmin}>
              <Button
                type="submit"
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut strokeWidth={1.75} aria-hidden />
                <span className="sr-only">Sign out</span>
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 lg:p-8">
        <div className="mx-auto max-w-[var(--container)]">{children}</div>
      </main>
    </div>
  );
}
