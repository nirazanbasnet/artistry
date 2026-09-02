"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * A list of short strings — badges, detail bullets, option values.
 *
 * A textarea of newline-separated values would have been half the code and
 * would have taught the salon that a stray blank line silently creates an
 * empty bullet. Each value gets its own labelled input instead.
 *
 * Every remove button names what it removes. "Remove" repeated eight times
 * down a form is useless to anyone listening to it rather than looking at it.
 */
export function StringListField({
  legend,
  hint,
  values,
  onChange,
  placeholder,
  addLabel,
}: {
  legend: string;
  hint?: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel: string;
}) {
  function update(index: number, value: string) {
    onChange(values.map((existing, i) => (i === index ? value : existing)));
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">{legend}</legend>
      {hint ? <p className="text-xs text-subtle">{hint}</p> : null}

      <div className="flex flex-col gap-2">
        {values.map((value, index) => (
          <div key={index} className="flex items-center gap-2">
            <Label htmlFor={`${legend}-${index}`} className="sr-only">
              {`${legend} ${index + 1}`}
            </Label>
            <Input
              id={`${legend}-${index}`}
              value={value}
              placeholder={placeholder}
              onChange={(event) => update(index, event.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onChange(values.filter((_, i) => i !== index))}
            >
              <X aria-hidden />
              <span className="sr-only">{`Remove ${value || `${legend} ${index + 1}`}`}</span>
            </Button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => onChange([...values, ""])}
      >
        <Plus aria-hidden />
        {addLabel}
      </Button>
    </fieldset>
  );
}
