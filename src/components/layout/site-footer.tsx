import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/ui/logo";
import { nav } from "@/config/nav";
import { siteConfig } from "@/config/site";
import type { Brand } from "@/types/brand";

/**
 * Shared footer. Sits on `--secondary` — near-black espresso on the salon,
 * bone on Blingg (where the page is already dark, so the footer inverts to
 * stay distinct), warm ink on Kids.
 */
export function SiteFooter({ brand }: { brand: Brand }) {
  const links = nav[brand];
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-secondary text-secondary-foreground">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-8 lg:py-20">
        <div className="flex flex-col gap-6">
          {/* Inverted band: the knock-out marks need the footer's own ground. */}
          <Logo variant="wordmark" className="h-10 w-auto [--logo-ground:var(--secondary)]" />

          <p className="max-w-xs text-sm leading-relaxed text-secondary-muted">
            {siteConfig.description}
          </p>

          <address className="flex flex-col gap-3 text-sm text-secondary-muted not-italic">
            <a href={siteConfig.mapsUrl} className="flex gap-3 transition-colors hover:text-secondary-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {siteConfig.address.street}
                <br />
                {siteConfig.address.locality}, {siteConfig.address.region}
              </span>
            </a>
            <a href={siteConfig.phoneHref} className="flex items-center gap-3 transition-colors hover:text-secondary-foreground">
              <Phone className="size-4 shrink-0" aria-hidden />
              {siteConfig.phone}
            </a>
            <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-3 transition-colors hover:text-secondary-foreground">
              <Mail className="size-4 shrink-0" aria-hidden />
              {siteConfig.email}
            </a>
          </address>
        </div>

        {links.columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
            <h2 className="font-sans text-xs tracking-[0.2em] text-secondary-muted uppercase">
              {column.title}
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-secondary-muted transition-colors hover:text-secondary-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-current/12">
        <div className="container-page flex flex-col gap-4 py-6 text-xs text-secondary-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.legalName}. All rights reserved.
          </p>

          <ul className="flex flex-wrap gap-5">
            {siteConfig.socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  rel="noreferrer noopener"
                  target="_blank"
                  className="transition-colors hover:text-secondary-foreground"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
