"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { SelectField } from "@/components/admin/select-field";
import { ToggleField } from "@/components/admin/toggle-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveService } from "@/features/admin/content-actions";
import type { AdminServiceCategory } from "@/features/admin/content-queries";
import {
  serviceSchema,
  type ServiceFormValues,
  type ServiceInput,
} from "@/lib/validation";

export function ServiceForm({
  categories,
  service,
}: {
  categories: AdminServiceCategory[];
  service?: ServiceInput;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const mode = service ? "update" : "create";

  const {
    register,
    handleSubmit,
    control,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<ServiceFormValues, unknown, ServiceInput>({
    resolver: zodResolver(serviceSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: service ?? {
      id: "",
      categorySlug: categories[0]?.slug ?? "",
      name: "",
      description: "",
      price: 0,
      position: 0,
      isActive: true,
    },
  });

  function onSubmit(values: ServiceInput) {
    startTransition(async () => {
      const result = await saveService(mode, values);

      if (!result.ok) {
        const entries = Object.entries(result.fieldErrors ?? {});
        for (const [field, messages] of entries) {
          setError(field as keyof ServiceFormValues, { message: messages[0] });
        }
        if (entries[0]) setFocus(entries[0][0] as keyof ServiceFormValues);
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push("/admin/services");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (formErrors) => {
        const first = Object.keys(formErrors)[0];
        if (first) setFocus(first as keyof ServiceFormValues);
      })}
      noValidate
      className="mt-6 flex max-w-2xl flex-col gap-5 rounded-lg border border-border bg-card p-6"
    >
      <Field
        label="Id"
        required
        hint={
          mode === "update"
            ? "Fixed. Booking requests reference this."
            : "A stable key, e.g. svc-hair-cut-women."
        }
        error={errors.id?.message}
      >
        {(props) => (
          <Input {...props} {...register("id")} readOnly={mode === "update"} />
        )}
      </Field>

      <Field label="Name" required error={errors.name?.message}>
        {(props) => <Input {...props} {...register("name")} />}
      </Field>

      <Controller
        control={control}
        name="categorySlug"
        render={({ field }) => (
          <SelectField
            label="Category"
            required
            value={field.value ?? ""}
            onChange={field.onChange}
            error={errors.categorySlug?.message}
            placeholder="Choose a category"
            options={categories.map((category) => ({
              value: category.slug,
              label: category.name,
            }))}
          />
        )}
      />

      <Field label="Description" error={errors.description?.message}>
        {(props) => <Textarea {...props} {...register("description")} rows={3} />}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Price (Rs.)" required error={errors.price?.message}>
          {(props) => (
            <Input
              {...props}
              {...register("price", { valueAsNumber: true })}
              type="number"
              step={1}
              min={0}
            />
          )}
        </Field>

        <Field
          label="Up to (Rs.)"
          hint="For work priced by length or complexity."
          error={errors.priceTo?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register("priceTo", {
                setValueAs: (value) =>
                  value === "" || value === null ? undefined : Number(value),
              })}
              type="number"
              step={1}
              min={0}
            />
          )}
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Minutes" error={errors.duration?.message}>
          {(props) => (
            <Input
              {...props}
              {...register("duration", {
                setValueAs: (value) =>
                  value === "" || value === null ? undefined : Number(value),
              })}
              type="number"
              step={5}
              min={0}
            />
          )}
        </Field>

        <Controller
          control={control}
          name="audience"
          render={({ field }) => (
            <SelectField
              label="Audience"
              // "" is not a legal Radix item value, so absence is its own
              // option and maps back to undefined on the way out.
              value={field.value ?? "any"}
              onChange={(value) => field.onChange(value === "any" ? undefined : value)}
              error={errors.audience?.message}
              options={[
                { value: "any", label: "Not specified" },
                { value: "men", label: "Men" },
                { value: "women", label: "Women" },
                { value: "unisex", label: "Unisex" },
              ]}
            />
          )}
        />

        <Field label="Position" error={errors.position?.message}>
          {(props) => (
            <Input
              {...props}
              {...register("position", { valueAsNumber: true })}
              type="number"
              step={1}
              min={0}
            />
          )}
        </Field>
      </div>

      <Controller
        control={control}
        name="isActive"
        render={({ field }) => (
          <ToggleField
            label="Show on the menu"
            description="Switch off to archive. Bookings already taken keep their reference to it."
            checked={field.value ?? true}
            onChange={field.onChange}
          />
        )}
      />

      <div className="flex gap-3">
        <Button type="submit" variant="ink" disabled={pending}>
          {pending ? "Saving…" : "Save service"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
