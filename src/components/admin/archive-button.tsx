"use client";

import { Archive, RotateCcw } from "lucide-react";

import { ConfirmAction } from "@/components/admin/confirm-action";
import { Button } from "@/components/ui/button";
import { setContentActive } from "@/features/admin/content-actions";

/**
 * Archive / restore for a content row.
 *
 * Archiving asks first, because it removes something from a live page.
 * Restoring does not — putting something back is not a decision anyone
 * regrets, and a confirmation on a safe action teaches people to click through
 * confirmations without reading them.
 */
export function ArchiveButton({
  table,
  id,
  label,
  isActive,
}: {
  table: "services" | "team_members" | "faqs";
  id: string;
  label: string;
  isActive: boolean;
}) {
  if (!isActive) {
    return (
      <ConfirmAction
        trigger={
          <Button type="button" variant="outline" size="sm">
            <RotateCcw strokeWidth={1.75} aria-hidden />
            Restore
          </Button>
        }
        triggerLabel={`Restore ${label}`}
        subject={label}
        title="Restore to the site?"
        description="It will appear on the site again straight away."
        confirmLabel="Restore"
        destructive={false}
        action={() => setContentActive(table, id, true)}
      />
    );
  }

  return (
    <ConfirmAction
      trigger={
        <Button type="button" variant="outline" size="sm">
          <Archive strokeWidth={1.75} aria-hidden />
          Archive
        </Button>
      }
      triggerLabel={`Archive ${label}`}
      subject={label}
      title="Archive this?"
      description="It stops appearing on the site immediately. Nothing is deleted, and you can restore it from this screen."
      confirmLabel="Archive"
      action={() => setContentActive(table, id, false)}
    />
  );
}
