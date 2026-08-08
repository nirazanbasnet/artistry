import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { brandLinks } from "@/config/nav";

/**
 * The root 404. It sits outside every brand layout — a missing route has no
 * brand — so it renders the salon palette from `<html data-brand="salon">`
 * and offers all three storefronts as ways out.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-6 py-20 text-center">
      <Link href="/" aria-label="Artistry — home">
        <Logo variant="badge" className="size-24" />
      </Link>

      <div className="flex flex-col gap-3">
        <p className="text-xs tracking-[0.22em] text-subtle uppercase">Error 404</p>
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] leading-tight">
          This page has
          <em className="text-primary italic"> grown out</em>
        </h1>
        <p className="mx-auto max-w-sm leading-relaxed text-muted-foreground">
          The link is broken or the page has moved. Here is everywhere else you could be.
        </p>
      </div>

      <ul className="flex flex-wrap justify-center gap-3">
        {brandLinks.map((brand) => (
          <li key={brand.href}>
            <Button asChild variant={brand.brand === "salon" ? "ink" : "outline"}>
              <Link href={brand.href}>{brand.title}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
