import { Breadcrumbs, type Crumb } from "@/components/layout/breadcrumbs";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * Masthead for every page that is not a landing page.
 *
 * Carries the breadcrumb trail, which is both a navigation aid and the visible
 * counterpart to the `BreadcrumbList` structured data — keeping them in the
 * same component is what stops the two drifting apart.
 */
export function PageHero({
  eyebrow,
  title,
  accent,
  description,
  breadcrumbs,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  description?: string;
  breadcrumbs?: Crumb[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-b border-border bg-muted", className)}>
      <div className="container-page py-12 lg:py-16">
        {breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} className="mb-6" /> : null}

        <Reveal>
          <div className="flex flex-col gap-4">
            {eyebrow ? (
              <p className="text-xs tracking-[0.22em] text-subtle uppercase">{eyebrow}</p>
            ) : null}

            <h1 className="max-w-3xl font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.06] font-normal">
              {title}
              {accent ? (
                <>
                  {" "}
                  <em className="text-primary italic">{accent}</em>
                </>
              ) : null}
            </h1>

            {description ? (
              <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}

            {children}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
