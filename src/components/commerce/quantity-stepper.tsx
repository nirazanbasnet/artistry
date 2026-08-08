"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-pill border border-border bg-card",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className="grid size-10 place-items-center rounded-pill transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-35"
      >
        <Minus className="size-3.5" aria-hidden />
      </button>

      {/* `aria-live` so a screen reader hears the new count without the focus
          leaving the button that changed it. */}
      <span
        aria-live="polite"
        aria-label={`${label}: ${value}`}
        className="w-8 text-center text-sm font-medium tabular-nums"
      >
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
        className="grid size-10 place-items-center rounded-pill transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-35"
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
