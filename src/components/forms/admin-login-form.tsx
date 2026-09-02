"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signInAdmin } from "@/features/admin/auth-actions";
import { adminLoginSchema, type AdminLoginInput } from "@/lib/validation";

/**
 * Admin sign-in.
 *
 * `mode: "onBlur"` with `reValidateMode: "onChange"` is the house rule: nobody
 * wants an error before they have finished the first word, but once a field
 * has been wrong it should tell you the moment it is right.
 */
export function AdminLoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: AdminLoginInput) {
    startTransition(async () => {
      const result = await signInAdmin(values);

      if (!result.ok) {
        toast.error(result.message);
        // A keyboard user who cannot see the toast still has to be taken to
        // the problem.
        setFocus("email");
        return;
      }

      // refresh() re-runs the layout so it picks up the session the action
      // just set; push() alone would render the admin shell against a stale
      // server payload that still thinks nobody is signed in.
      router.replace(next);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => setFocus("email"))}
      noValidate
      className="flex flex-col gap-5"
    >
      <Field label="Email" required error={errors.email?.message}>
        {(props) => (
          <Input
            {...props}
            {...register("email")}
            type="email"
            autoComplete="username"
            autoFocus
          />
        )}
      </Field>

      <Field label="Password" required error={errors.password?.message}>
        {(props) => (
          <Input
            {...props}
            {...register("password")}
            type="password"
            autoComplete="current-password"
          />
        )}
      </Field>

      <Button type="submit" variant="ink" disabled={pending} className="mt-1 w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
