import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Scissors } from "lucide-react";

import { ArchiveButton } from "@/components/admin/archive-button";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listAdminServiceCategories,
  listAdminServices,
} from "@/features/admin/content-queries";
import { formatPriceRange, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const [services, categories] = await Promise.all([
    listAdminServices(),
    listAdminServiceCategories(),
  ]);

  const names = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  return (
    <>
      <PageHeader
        title="Services"
        description="The salon menu, and the list the booking form offers."
        actions={
          <Button asChild variant="ink">
            <Link href="/admin/services/new">
              <Plus strokeWidth={2} aria-hidden />
              New service
            </Link>
          </Button>
        }
      />

      <div className="mt-6">
        {services.length === 0 ? (
          <EmptyState
            icon={Scissors}
            title="No services yet"
            description="Add the treatments the salon offers. They appear on the services page and in the booking form's picker."
            action={
              <Button asChild variant="ink">
                <Link href="/admin/services/new">Add a service</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="overflow-x-auto">
              <Table className="min-w-[48rem]">
                <caption className="sr-only">Salon services by category</caption>
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="text-foreground">Service</TableHead>
                    <TableHead className="text-foreground">Category</TableHead>
                    <TableHead className="text-right text-foreground">Price</TableHead>
                    <TableHead className="text-right text-foreground">Duration</TableHead>
                    <TableHead className="text-foreground">Menu</TableHead>
                    <TableHead className="text-right text-foreground">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {services.map((service) => (
                    <TableRow
                      key={service.id}
                      className={cn(!service.is_active && "bg-muted/40")}
                    >
                      <TableCell>
                        <Link
                          href={`/admin/services/${service.id}`}
                          className="font-medium underline-offset-4 hover:underline"
                        >
                          {service.name}
                        </Link>
                        <p className="text-xs text-subtle">{service.id}</p>
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {names[service.category_slug] ?? service.category_slug}
                      </TableCell>

                      <TableCell className="text-right font-medium tabular-nums">
                        {formatPriceRange(service.price, service.price_to ?? undefined)}
                      </TableCell>

                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {service.duration ? `${service.duration} min` : "Not set"}
                      </TableCell>

                      <TableCell>
                        {service.is_active ? (
                          <span className="text-muted-foreground">Live</span>
                        ) : (
                          <StatusBadge label="Archived" tone="neutral" />
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <ArchiveButton
                          table="services"
                          id={service.id}
                          label={service.name}
                          isActive={service.is_active}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <p className="border-t border-border px-4 py-2.5 text-xs text-subtle">
              {pluralize(services.length, "service")} on the menu.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
