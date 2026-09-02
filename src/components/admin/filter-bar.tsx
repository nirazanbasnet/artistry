"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type FilterSelect = {
  name: string;
  label: string;
  value: string;
  /** The option representing "no filter". Its value is dropped from the URL. */
  allLabel: string;
  options: { value: string; label: string }[];
};

/**
 * The filter row above a list.
 *
 * Selects apply on change; the search box applies on submit. That split is
 * deliberate — a select has a small, known set of values so applying instantly
 * is a shortcut, whereas re-querying on every keystroke of a search term fires
 * a request per letter and moves the results out from under someone still
 * typing.
 *
 * Filters live in the URL, so a filtered list can be bookmarked, shared with
 * a colleague, and survives a refresh.
 */
export function FilterBar({
  basePath,
  hidden = {},
  search,
  selects,
}: {
  basePath: string;
  /** Params carried through every change, e.g. the current storefront. */
  hidden?: Record<string, string>;
  search?: { value: string; placeholder: string; label: string };
  selects: FilterSelect[];
}) {
  const searchId = useId();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [term, setTerm] = useState(search?.value ?? "");

  function navigate(overrides: Record<string, string>) {
    const params = new URLSearchParams({ ...hidden });

    for (const select of selects) {
      const next = overrides[select.name] ?? select.value;
      if (next && next !== "all") params.set(select.name, next);
    }

    const nextTerm = overrides.search ?? term;
    if (nextTerm) params.set("search", nextTerm);

    const query = params.toString();
    startTransition(() => router.push(query ? `${basePath}?${query}` : basePath));
  }

  const isFiltered =
    Boolean(term) || selects.some((select) => select.value && select.value !== "all");

  return (
    <div className="flex flex-wrap items-end gap-3">
      {search ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            navigate({});
          }}
          className="flex flex-col gap-1.5"
        >
          <label htmlFor={searchId} className="text-xs font-medium text-muted-foreground">
            {search.label}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
              strokeWidth={1.75}
              aria-hidden
            />
            <Input
              id={searchId}
              type="search"
              value={term}
              placeholder={search.placeholder}
              onChange={(event) => setTerm(event.target.value)}
              className="h-9 w-56 bg-card pl-9"
            />
          </div>
        </form>
      ) : null}

      {selects.map((select) => (
        <div key={select.name} className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            {select.label}
          </span>
          <Select
            value={select.value || "all"}
            onValueChange={(value) => navigate({ [select.name]: value })}
          >
            <SelectTrigger size="sm" aria-label={select.label} className="h-9 w-44 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{select.allLabel}</SelectItem>
              {select.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}

      {isFiltered ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pending}
          className="text-muted-foreground"
          onClick={() => {
            setTerm("");
            startTransition(() => {
              const params = new URLSearchParams({ ...hidden });
              const query = params.toString();
              router.push(query ? `${basePath}?${query}` : basePath);
            });
          }}
        >
          <X strokeWidth={1.75} aria-hidden />
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
