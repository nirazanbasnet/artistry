import type { Metadata } from "next";
import { AlertTriangle, CalendarClock } from "lucide-react";

import { EmptyState } from "@/components/admin/empty-state";
import { FilterBar } from "@/components/admin/filter-bar";
import { BookingStatusSelect } from "@/components/admin/inbox-controls";
import { PageHeader } from "@/components/admin/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listBookings } from "@/features/admin/inbox-queries";
import { BOOKING_STATUS_OPTIONS } from "@/features/admin/statuses";
import { formatDate, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Bookings" };

const TIME_LABEL: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: requested } = await searchParams;
  const status = BOOKING_STATUS_OPTIONS.some((option) => option.value === requested)
    ? requested
    : undefined;

  const bookings = await listBookings(status);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <>
      <PageHeader
        title="Bookings"
        description="These are requests, not confirmed appointments. The salon confirms by phone."
      />

      <div className="mt-6">
        <FilterBar
          basePath="/admin/bookings"
          selects={[
            {
              name: "status",
              label: "Status",
              value: status ?? "all",
              allLabel: "Any status",
              options: BOOKING_STATUS_OPTIONS,
            },
          ]}
        />
      </div>

      <div className="mt-5">
        {bookings.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            tone={status ? "filtered" : "empty"}
            title={status ? "No bookings match that status" : "No booking requests yet"}
            description={
              status
                ? "Clear the filter to see every request that has come in."
                : "Requests from the booking form land here, and the salon is emailed the details."
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <div className="overflow-x-auto">
              <Table className="min-w-[54rem]">
                <caption className="sr-only">Booking requests, newest first</caption>
                <TableHeader>
                  <TableRow className="bg-muted hover:bg-muted">
                    <TableHead className="text-foreground">Reference</TableHead>
                    <TableHead className="text-foreground">Customer</TableHead>
                    <TableHead className="text-foreground">Service</TableHead>
                    <TableHead className="text-foreground">Requested for</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {bookings.map((booking) => {
                    // A pending request whose date has passed is the failure
                    // mode worth designing for: nobody replied, and the slot
                    // is gone.
                    const stale =
                      booking.status === "pending" &&
                      new Date(`${booking.date}T00:00:00`) < today;

                    return (
                      <TableRow
                        key={booking.id}
                        className={cn(stale && "bg-destructive/5 hover:bg-destructive/5")}
                      >
                        <TableCell>
                          <span className="font-medium">{booking.reference}</span>
                          {booking.email_error ? (
                            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-destructive">
                              <AlertTriangle className="size-3" strokeWidth={2} aria-hidden />
                              Email failed
                            </p>
                          ) : null}
                        </TableCell>

                        <TableCell>
                          <span className="block">{booking.name}</span>
                          <a
                            href={`tel:${booking.phone.replace(/\s/g, "")}`}
                            className="text-xs text-subtle underline-offset-4 hover:underline"
                          >
                            {booking.phone}
                          </a>
                        </TableCell>

                        <TableCell className="text-muted-foreground">
                          {booking.service_name}
                        </TableCell>

                        <TableCell>
                          <span className="block">{formatDate(booking.date)}</span>
                          <span className="text-xs text-subtle">
                            {TIME_LABEL[booking.time] ?? booking.time}
                          </span>
                          {stale ? (
                            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-destructive">
                              <AlertTriangle className="size-3" strokeWidth={2} aria-hidden />
                              Date has passed
                            </p>
                          ) : null}
                        </TableCell>

                        <TableCell>
                          <BookingStatusSelect id={booking.id} value={booking.status} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <p className="border-t border-border px-4 py-2.5 text-xs text-subtle">
              {pluralize(bookings.length, "request")}, newest first.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
