"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ArchiveButton } from "@/components/admin/archive-button";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveFaq } from "@/features/admin/content-actions";
import { faqSchemaInput } from "@/lib/validation";
import type { AdminFaq } from "@/features/admin/content-queries";

/**
 * FAQ editing, inline.
 *
 * Two text fields and eight rows: a list page plus a form page per item would
 * be three navigations to fix a typo. Everything is on one screen and each row
 * saves itself.
 */
function FaqRow({ faq, mode }: { faq: AdminFaq; mode: "create" | "update" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState({
    id: faq.id,
    question: faq.question,
    answer: faq.answer,
    position: faq.position,
    isActive: faq.is_active,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function save() {
    const parsed = faqSchemaInput.safeParse(draft);

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});

    startTransition(async () => {
      const result = await saveFaq(mode, parsed.data);

      if (!result.ok) {
        setErrors(
          Object.fromEntries(
            Object.entries(result.fieldErrors ?? {}).map(([key, messages]) => [
              key,
              messages[0],
            ]),
          ),
        );
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      {mode === "create" ? (
        <Field label="Id" required hint="e.g. faq-parking." error={errors.id}>
          {(props) => (
            <Input
              {...props}
              value={draft.id}
              onChange={(event) => setDraft({ ...draft, id: event.target.value })}
            />
          )}
        </Field>
      ) : null}

      <Field label="Question" required error={errors.question}>
        {(props) => (
          <Input
            {...props}
            value={draft.question}
            onChange={(event) => setDraft({ ...draft, question: event.target.value })}
          />
        )}
      </Field>

      <Field label="Answer" required error={errors.answer}>
        {(props) => (
          <Textarea
            {...props}
            rows={4}
            value={draft.answer}
            onChange={(event) => setDraft({ ...draft, answer: event.target.value })}
          />
        )}
      </Field>

      <div className="flex flex-wrap items-end gap-4">
        <Field label="Position" className="w-28" error={errors.position}>
          {(props) => (
            <Input
              {...props}
              type="number"
              min={0}
              step={1}
              value={draft.position}
              onChange={(event) =>
                setDraft({ ...draft, position: Number(event.target.value) })
              }
            />
          )}
        </Field>

        <Button type="button" variant="ink" size="sm" disabled={pending} onClick={save}>
          {pending ? "Saving…" : mode === "create" ? "Add question" : "Save"}
          <span className="sr-only">{`: ${draft.question || "new question"}`}</span>
        </Button>

        {mode === "update" ? (
          <ArchiveButton
            table="faqs"
            id={faq.id}
            label={faq.question}
            isActive={faq.is_active}
          />
        ) : null}

        {mode === "update" && !faq.is_active ? (
          <span className="text-sm text-muted-foreground">
            Archived. Not shown on the page, and not in the rich result.
          </span>
        ) : null}
      </div>
    </li>
  );
}

export function FaqEditor({ faqs }: { faqs: AdminFaq[] }) {
  const [adding, setAdding] = useState(false);

  const blank: AdminFaq = {
    id: "",
    question: "",
    answer: "",
    position: faqs.length,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  return (
    <>
      <ul className="mt-6 flex flex-col gap-4">
        {faqs.map((faq) => (
          <FaqRow key={faq.id} faq={faq} mode="update" />
        ))}

        {adding ? <FaqRow faq={blank} mode="create" /> : null}
      </ul>

      {!adding ? (
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setAdding(true)}
        >
          <Plus aria-hidden />
          Add a question
        </Button>
      ) : null}
    </>
  );
}
