"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { submitContactMessage } from "@/features/booking/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, type ContactInput } from "@/lib/validation";

const SUBJECTS = [
  { value: "booking", label: "Booking an appointment" },
  { value: "products", label: "A product or order" },
  { value: "bridal", label: "Bridal & events" },
  { value: "other", label: "Something else" },
] as const;

export function ContactForm() {
  const [pending, startTransition] = useTransition();
  const [reference, setReference] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "booking", message: "" },
  });

  const subject = watch("subject");

  function onSubmit(values: ContactInput) {
    startTransition(async () => {
      const result = await submitContactMessage(values);

      if (!result.ok) {
        // The server re-runs the same schema, so anything it rejects that the
        // client accepted is worth surfacing on the field rather than swallowing.
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as keyof ContactInput, { message: messages[0] });
        }
        toast.error(result.message);
        return;
      }

      setReference(result.reference);
      toast.success(result.message);
      reset();
    });
  }

  if (reference) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <h3 className="font-display text-2xl">Thank you</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your message is with the salon. We reply the same day, usually sooner.
        </p>
        <p className="mt-4 text-xs tracking-[0.16em] text-subtle uppercase">
          Reference {reference}
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setReference(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" required error={errors.name?.message}>
          {(props) => <Input {...props} {...register("name")} autoComplete="name" />}
        </Field>

        <Field label="Email" required error={errors.email?.message}>
          {(props) => (
            <Input {...props} {...register("email")} type="email" autoComplete="email" />
          )}
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Phone"
          hint="Optional — but faster than email."
          error={errors.phone?.message}
        >
          {(props) => (
            <Input {...props} {...register("phone")} type="tel" autoComplete="tel" />
          )}
        </Field>

        <Field label="What is it about?" required error={errors.subject?.message}>
          {(props) => (
            <Select
              value={subject}
              onValueChange={(value) =>
                setValue("subject", value as ContactInput["subject"], {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger id={props.id} aria-invalid={props["aria-invalid"]} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>
      </div>

      <Field label="Message" required error={errors.message?.message}>
        {(props) => <Textarea {...props} {...register("message")} rows={5} />}
      </Field>

      <Button type="submit" size="lg" disabled={pending} className="mt-1">
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
