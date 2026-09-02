import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TeamForm } from "@/components/forms/team-form";
import { getAdminTeamMember } from "@/features/admin/content-queries";
import type { TeamMemberInput } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit team member" };

export default async function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await getAdminTeamMember(id);

  if (!member) notFound();

  const values: TeamMemberInput = {
    id: member.id,
    name: member.name,
    role: member.role,
    bio: member.bio,
    since: member.since,
    image: member.image,
    position: member.position,
    isActive: member.is_active,
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{member.name}</h1>
      <p className="mt-1 mb-8 text-muted-foreground">
        Changes appear on the site immediately.
      </p>

      <TeamForm member={values} />
    </>
  );
}
