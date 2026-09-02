"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/validation";

/**
 * A destructive action behind a real dialog.
 *
 * This replaces `window.confirm`, which cannot be styled, renders a browser
 * chrome dialog that says the page's hostname, traps focus differently on
 * every platform, and is suppressible — so a member of staff who ticked "stop
 * showing these" once would silently archive products from then on with no
 * confirmation at all.
 *
 * The trigger's accessible name includes the subject, because a column of
 * eight buttons all called "Archive" is unusable to anyone listening rather
 * than looking.
 */
export function ConfirmAction({
  trigger,
  triggerLabel,
  subject,
  title,
  description,
  confirmLabel,
  action,
  destructive = true,
}: {
  trigger: React.ReactNode;
  /** Read out in place of the visible label, e.g. "Archive Bond Repair Shampoo". */
  triggerLabel: string;
  subject: string;
  title: string;
  description: string;
  confirmLabel: string;
  action: () => Promise<ActionResult>;
  destructive?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function run() {
    startTransition(async () => {
      const result = await action();

      if (result.ok) {
        toast.success(result.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild aria-label={triggerLabel}>
        {trigger}
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <p className="rounded-md bg-muted px-3 py-2 text-sm font-medium break-words">
          {subject}
        </p>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          {/*
            Not AlertDialogAction: that closes the dialog on click, which would
            dismiss it before the server action returns and leave a failure
            with nowhere to be shown.
          */}
          <Button
            type="button"
            variant={destructive ? "destructive" : "ink"}
            disabled={pending}
            onClick={run}
          >
            {pending ? "Working…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { AlertDialogAction };
