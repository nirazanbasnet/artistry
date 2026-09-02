"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ImageUploader } from "@/components/admin/image-uploader";
import { ToggleField } from "@/components/admin/toggle-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveTeamMember } from "@/features/admin/content-actions";
import {
  teamMemberSchema,
  type TeamMemberFormValues,
  type TeamMemberInput,
} from "@/lib/validation";

/**
 * A crew member. Reuses the product image uploader — one photo rather than a
 * gallery, so the array is kept to its first entry.
 */
export function TeamForm({ member }: { member?: TeamMemberInput }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const mode = member ? "update" : "create";

  const {
    register,
    handleSubmit,
    control,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<TeamMemberFormValues, unknown, TeamMemberInput>({
    resolver: zodResolver(teamMemberSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: member ?? {
      id: "",
      name: "",
      role: "",
      bio: "",
      since: new Date().getFullYear(),
      image: "",
      position: 0,
      isActive: true,
    },
  });

  function onSubmit(values: TeamMemberInput) {
    startTransition(async () => {
      const result = await saveTeamMember(mode, values);

      if (!result.ok) {
        const entries = Object.entries(result.fieldErrors ?? {});
        for (const [field, messages] of entries) {
          setError(field as keyof TeamMemberFormValues, { message: messages[0] });
        }
        if (entries[0]) setFocus(entries[0][0] as keyof TeamMemberFormValues);
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push("/admin/team");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (formErrors) => {
        const first = Object.keys(formErrors)[0];
        if (first) setFocus(first as keyof TeamMemberFormValues);
      })}
      noValidate
      className="mt-6 flex max-w-2xl flex-col gap-5 rounded-lg border border-border bg-card p-6"
    >
      <Field
        label="Id"
        required
        hint={mode === "update" ? "Fixed." : "A stable key, e.g. team-sabina."}
        error={errors.id?.message}
      >
        {(props) => (
          <Input {...props} {...register("id")} readOnly={mode === "update"} />
        )}
      </Field>

      <Field label="Name" required error={errors.name?.message}>
        {(props) => <Input {...props} {...register("name")} />}
      </Field>

      <Field
        label="Role"
        required
        hint="e.g. Founder · Senior Stylist"
        error={errors.role?.message}
      >
        {(props) => <Input {...props} {...register("role")} />}
      </Field>

      <Field label="Bio" error={errors.bio?.message}>
        {(props) => <Textarea {...props} {...register("bio")} rows={4} />}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="In the chair since"
          required
          hint="The year, shown as a stat on the card."
          error={errors.since?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register("since", { valueAsNumber: true })}
              type="number"
              step={1}
            />
          )}
        </Field>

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
        name="image"
        render={({ field }) => (
          <ImageUploader
            brand="salon"
            slug="team"
            images={field.value ? [field.value] : []}
            // One photo per person: keep the last one added rather than
            // silently stacking a gallery this card cannot render.
            onChange={(next) => field.onChange(next[next.length - 1] ?? "")}
          />
        )}
      />

      <Controller
        control={control}
        name="isActive"
        render={({ field }) => (
          <ToggleField
            label="Show on the site"
            description="Switch off to remove them from the crew section and the booking form."
            checked={field.value ?? true}
            onChange={field.onChange}
          />
        )}
      />

      <div className="flex gap-3">
        <Button type="submit" variant="ink" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
