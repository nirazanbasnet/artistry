import { AdminScope } from "@/components/admin/admin-scope";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/features/admin/guard";

/**
 * Every signed-in admin page renders through here, so the authorisation check
 * happens once for the whole portal rather than being remembered per route.
 *
 * `proxy.ts` has already redirected anyone without a session; this is the
 * check that the session belongs to someone on the admin roster.
 */
export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <>
      <AdminScope />
      <AdminShell email={user.email ?? ""}>{children}</AdminShell>
    </>
  );
}
