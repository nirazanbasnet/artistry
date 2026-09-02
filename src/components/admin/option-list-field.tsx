"use client";

import { Plus, X } from "lucide-react";

import { StringListField } from "@/components/admin/string-list-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ProductOption } from "@/types/catalog";

/**
 * Product options — `[{ name: "Size", values: ["2–3y", "4–5y"] }]`.
 *
 * A JSON textarea would have been one component instead of two, and would have
 * meant the salon debugging a trailing comma. Options are display-only today;
 * when stock is tracked per size this is the editor a variants table grows out
 * of.
 */
export function OptionListField({
  options,
  onChange,
}: {
  options: ProductOption[];
  onChange: (next: ProductOption[]) => void;
}) {
  function update(index: number, patch: Partial<ProductOption>) {
    onChange(options.map((option, i) => (i === index ? { ...option, ...patch } : option)));
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium">Options</legend>
      <p className="text-xs text-subtle">
        Shown as choices on the product page: size, shade, length. Leave empty if
        there is only one version.
      </p>

      {options.map((option, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border border-border p-4"
        >
          <div className="flex items-end gap-2">
            <Field label="Option name" className="flex-1">
              {(props) => (
                <Input
                  {...props}
                  value={option.name}
                  placeholder="Size"
                  onChange={(event) => update(index, { name: event.target.value })}
                />
              )}
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="mb-1"
              onClick={() => onChange(options.filter((_, i) => i !== index))}
            >
              <X aria-hidden />
              <span className="sr-only">{`Remove the ${option.name || "unnamed"} option`}</span>
            </Button>
          </div>

          <StringListField
            legend={`${option.name || "Option"} values`}
            values={option.values}
            placeholder="300ml"
            addLabel="Add value"
            onChange={(values) => update(index, { values })}
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => onChange([...options, { name: "", values: [""] }])}
      >
        <Plus aria-hidden />
        Add option
      </Button>
    </fieldset>
  );
}
