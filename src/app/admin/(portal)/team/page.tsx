import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus, UserRound, Users } from "lucide-react";

import { ArchiveButton } from "@/components/admin/archive-button";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { listAdminTeam } from "@/features/admin/content-queries";
import { resolveImageUrl } from "@/lib/images";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Team" };

export default async function AdminTeamPage() {
  const team = await listAdminTeam();

  return (
    <>
      <PageHeader
        title="Team"
        description="The crew section on the site, and the stylist list on the booking form."
        actions={
          <Button asChild variant="ink">
            <Link href="/admin/team/new">
              <Plus strokeWidth={2} aria-hidden />
              Add someone
            </Link>
          </Button>
        }
      />

      <div className="mt-6">
        {team.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Nobody added yet"
            description="Add the people who work in the salon. They appear in the crew section and as stylist options when a customer books."
            action={
              <Button asChild variant="ink">
                <Link href="/admin/team/new">Add someone</Link>
              </Button>
            }
          />
        ) : (
          <>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {team.map((member) => (
                <li
                  key={member.id}
                  className={cn(
                    "flex gap-4 rounded-lg border border-border bg-card p-4",
                    !member.is_active && "bg-muted/40",
                  )}
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border ring-inset">
                    {member.image ? (
                      <Image
                        src={resolveImageUrl(member.image)}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="grid size-full place-items-center text-subtle">
                        <UserRound className="size-5" strokeWidth={1.75} aria-hidden />
                      </span>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/team/${member.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {member.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {member.role}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {member.is_active ? null : (
                        <StatusBadge label="Archived" tone="neutral" />
                      )}
                      <ArchiveButton
                        table="team_members"
                        id={member.id}
                        label={member.name}
                        isActive={member.is_active}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-xs text-subtle">
              {pluralize(team.length, "person", "people")} on the crew.
            </p>
          </>
        )}
      </div>
    </>
  );
}
