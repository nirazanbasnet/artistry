import { cn } from "@/lib/utils";

/**
 * A status, shown as a dot plus its name.
 *
 * The colour is a second channel, never the only one: the word is always
 * present, so the badge still reads for anyone who cannot separate the hues.
 * That is also why the dot uses the decorative `--brand-*` tokens rather than
 * a tinted background with coloured text — those tokens are not required to
 * carry type, and here they do not have to.
 */
const TONE = {
  neutral: "bg-subtle",
  progress: "bg-brand-c",
  active: "bg-brand-a",
  done: "bg-brand-b",
  stopped: "bg-destructive",
} as const;

export type StatusTone = keyof typeof TONE;

/** Where each status sits in the salon's actual workflow. */
export const ORDER_TONE: Record<string, StatusTone> = {
  received: "neutral",
  awaiting_payment: "progress",
  paid: "done",
  dispatched: "active",
  collected: "done",
  cancelled: "stopped",
};

export const BOOKING_TONE: Record<string, StatusTone> = {
  pending: "progress",
  confirmed: "active",
  declined: "neutral",
  completed: "done",
};

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium whitespace-nowrap text-foreground",
        className,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-pill", TONE[tone])} aria-hidden />
      {label}
    </span>
  );
}
