"use client";

import { Field } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SelectOption = { value: string; label: string };

/**
 * A labelled select, built on the shadcn/Radix primitive.
 *
 * Not a native `<select>`: those cannot be styled consistently across
 * platforms, and on Windows they render a system dropdown that ignores the
 * portal's palette entirely. Radix gives a real listbox with typeahead and
 * arrow-key navigation, which a native select also has — the difference is
 * that this one looks like the rest of the product.
 *
 * `Field` owns the id plumbing, so `aria-invalid`, `aria-describedby` and the
 * `role="alert"` error message stay wired the same way as every other control
 * in the app rather than being re-derived here.
 */
export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select…",
  error,
  hint,
  required,
  className,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      {(props) => (
        <Select value={value} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger
            id={props.id}
            aria-invalid={props["aria-invalid"]}
            aria-describedby={props["aria-describedby"]}
            className="h-10 w-full"
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  );
}
