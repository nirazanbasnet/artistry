"use client";

import { useId, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ActionResult } from "@/lib/validation";

/**
 * A status control that saves on change.
 *
 * Constrained to the values the database knows, so a status can never drift
 * into "Recieved". The visible label stays fixed and the outcome is announced
 * through a toast — a control whose accessible name changed with its value is
 * one assistive tech loses track of, and one that breaks every name-based test
 * query.
 */
export function StatusSelect({
  id,
  label,
  value,
  options,
  onSelect,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onSelect: (id: string, value: string) => Promise<ActionResult>;
}) {
  const selectId = useId();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Select
      value={value}
      disabled={pending}
      onValueChange={(next) =>
        startTransition(async () => {
          const result = await onSelect(id, next);
          if (result.ok) {
            toast.success(result.message);
            router.refresh();
          } else {
            toast.error(result.message);
          }
        })
      }
    >
      <SelectTrigger id={selectId} size="sm" aria-label={label} className="w-[10.5rem]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
