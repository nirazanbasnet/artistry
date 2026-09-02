"use client";

import { useId } from "react";

import { Switch } from "@/components/ui/switch";

/**
 * A switch with a label and a line of consequence.
 *
 * A bare checkbox reading "Show on the storefront" tells staff what the box
 * is, not what happens when they clear it. The description line does that,
 * and it is `aria-describedby` rather than decoration so the same sentence is
 * announced rather than skipped.
 */
export function ToggleField({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const descriptionId = `${id}-description`;

  return (
    <div className="flex items-start justify-between gap-4 rounded-md border border-border bg-card px-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {description ? (
          <p id={descriptionId} className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
      />
    </div>
  );
}
