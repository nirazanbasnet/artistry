"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { submitBookingRequest } from "@/features/booking/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { bookingSchema, type BookingInput } from "@/lib/validation";
import { formatDate } from "@/lib/format";

const TIME_LABELS = {
  morning: "Morning · before 12",
  afternoon: "Afternoon · 12 to 4",
  evening: "Evening · after 4",
} as const;

/**
 * A request, not a reservation.
 *
 * The salon confirms every booking by phone, so this collects a preferred day
 * and a rough time-of-day rather than pretending to hold a slot it cannot see.
 * That honesty is the design: a fake slot picker would generate no-shows the
 * moment two people picked the same 2pm.
 */
export function BookingForm({
  services,
  stylists,
}: {
  services: { id: string; name: string; category: string }[];
  stylists: { id: string; name: string; role: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [confirmed, setConfirmed] = useState<
    { reference: string; values: BookingInput } | null
  >(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      serviceId: "",
      date: "",
      time: "morning",
      stylist: "",
      notes: "",
    },
  });

  const serviceId = watch("serviceId");
  const time = watch("time");
  const stylist = watch("stylist");

  // Group the flat service list back under its category for the picker.
  const grouped = services.reduce<Record<string, typeof services>>((acc, service) => {
    (acc[service.category] ??= []).push(service);
    return acc;
  }, {});

  const today = new Date().toISOString().slice(0, 10);

  function onSubmit(values: BookingInput) {
    startTransition(async () => {
      const result = await submitBookingRequest(values);

      if (!result.ok) {
        for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as keyof BookingInput, { message: messages[0] });
        }
        toast.error(result.message);
        return;
      }

      setConfirmed({ reference: result.reference, values });
      toast.success(result.message);
    });
  }

  if (confirmed) {
    const service = services.find((s) => s.id === confirmed.values.serviceId);

    return (
      <div className="rounded-xl border border-border bg-card p-8 sm:p-10">
        <span className="grid size-12 place-items-center rounded-pill bg-muted text-primary">
          <CalendarCheck className="size-5" aria-hidden />
        </span>

        <h2 className="mt-5 font-display text-2xl">Request received</h2>
        <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
          We will call {confirmed.values.phone} to confirm the exact time. Nothing is
          booked until you hear from us — usually within a couple of hours during opening
          hours.
        </p>

        <dl className="mt-6 grid gap-3 border-t border-border pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-subtle">Reference</dt>
            <dd className="font-medium">{confirmed.reference}</dd>
          </div>
          <div>
            <dt className="text-subtle">Service</dt>
            <dd className="font-medium">{service?.name ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-subtle">Preferred day</dt>
            <dd className="font-medium">{formatDate(confirmed.values.date)}</dd>
          </div>
          <div>
            <dt className="text-subtle">Preferred time</dt>
            <dd className="font-medium">{TIME_LABELS[confirmed.values.time]}</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 sm:p-8"
    >
      <Field label="What would you like booked?" required error={errors.serviceId?.message}>
        {(props) => (
          <Select
            value={serviceId}
            onValueChange={(value) => setValue("serviceId", value, { shouldValidate: true })}
          >
            <SelectTrigger
              id={props.id}
              aria-invalid={props["aria-invalid"]}
              aria-describedby={props["aria-describedby"]}
              className="w-full"
            >
              <SelectValue placeholder="Choose a service" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(grouped).map(([category, items]) => (
                <SelectGroup key={category}>
                  <SelectLabel>{category}</SelectLabel>
                  {items.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      {service.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Preferred date" required error={errors.date?.message}>
          {(props) => <Input {...props} {...register("date")} type="date" min={today} />}
        </Field>

        <Field label="Preferred time" required error={errors.time?.message}>
          {(props) => (
            <Select
              value={time}
              onValueChange={(value) =>
                setValue("time", value as BookingInput["time"], { shouldValidate: true })
              }
            >
              <SelectTrigger id={props.id} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIME_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>
      </div>

      <Field
        label="Anyone in particular?"
        hint="Optional. Leave it to us and we will match you to whoever is free."
        error={errors.stylist?.message}
      >
        {(props) => (
          <Select
            value={stylist || "any"}
            onValueChange={(value) => setValue("stylist", value === "any" ? "" : value)}
          >
            <SelectTrigger id={props.id} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">No preference</SelectItem>
              {stylists.map((member) => (
                <SelectItem key={member.id} value={member.name}>
                  {member.name} · {member.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" required error={errors.name?.message}>
          {(props) => <Input {...props} {...register("name")} autoComplete="name" />}
        </Field>

        <Field
          label="Phone"
          required
          hint="We confirm by call or Viber."
          error={errors.phone?.message}
        >
          {(props) => (
            <Input {...props} {...register("phone")} type="tel" autoComplete="tel" />
          )}
        </Field>
      </div>

      <Field label="Email" hint="Optional." error={errors.email?.message}>
        {(props) => (
          <Input {...props} {...register("email")} type="email" autoComplete="email" />
        )}
      </Field>

      <Field
        label="Anything we should know?"
        hint="Allergies, a reference photo you will bring, a hard finish time."
        error={errors.notes?.message}
      >
        {(props) => <Textarea {...props} {...register("notes")} rows={4} />}
      </Field>

      <Button type="submit" size="lg" variant="ink" disabled={pending} className="mt-1">
        {pending ? "Sending…" : "Send request"}
      </Button>

      <p className="text-center text-xs text-subtle">
        This sends a request. Your appointment is confirmed when we call you back.
      </p>
    </form>
  );
}
