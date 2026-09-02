import type { Metadata } from "next";

/**
 * Everything under `/admin`, signed in or not.
 *
 * This layer carries only the noindex declaration, because the login page and
 * the portal look nothing alike: login is a centred card on a bare page, the
 * portal is a sidebar shell behind an authorisation check. The `(portal)`
 * route group below holds the latter, which is what keeps `/admin/login`
 * reachable without a session.
 */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Artistry admin" },
  // Belt and braces with robots.ts. A portal that gets indexed leaks the
  // salon's operational structure into search results.
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
