"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Undo2 } from "lucide-react";
import { toast } from "sonner";

import { StatusSelect } from "@/components/admin/status-select";
import { Button } from "@/components/ui/button";
import {
  setBookingStatus,
  setMessageHandled,
  setOrderStatus,
} from "@/features/admin/inbox-actions";
import {
  BOOKING_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
} from "@/features/admin/statuses";

/**
 * Thin client wrappers, so the list pages stay server components and still
 * hand a server action to an interactive control.
 */

export function OrderStatusSelect({ id, value }: { id: string; value: string }) {
  return (
    <StatusSelect
      id={id}
      label="Order status"
      value={value}
      options={ORDER_STATUS_OPTIONS}
      onSelect={setOrderStatus}
    />
  );
}

export function BookingStatusSelect({ id, value }: { id: string; value: string }) {
  return (
    <StatusSelect
      id={id}
      label="Booking status"
      value={value}
      options={BOOKING_STATUS_OPTIONS}
      onSelect={setBookingStatus}
    />
  );
}

export function HandledToggle({
  id,
  handled,
  subject,
}: {
  id: string;
  handled: boolean;
  subject: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant={handled ? "ghost" : "outline"}
      size="sm"
      disabled={pending}
     
      onClick={() =>
        startTransition(async () => {
          const result = await setMessageHandled(id, !handled);
          if (result.ok) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        })
      }
    >
      {handled ? (
        <Undo2 strokeWidth={1.75} aria-hidden />
      ) : (
        <Check strokeWidth={1.75} aria-hidden />
      )}
      {handled ? "Reopen" : "Mark handled"}
      {/* The visible label repeats down the list; the name says which one. */}
      <span className="sr-only">{`: ${subject}`}</span>
    </Button>
  );
}
