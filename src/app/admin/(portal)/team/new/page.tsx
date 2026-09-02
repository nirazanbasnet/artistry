import type { Metadata } from "next";

import { TeamForm } from "@/components/forms/team-form";

export const metadata: Metadata = { title: "Add someone" };

export default function NewTeamMemberPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Add someone</h1>
      <p className="mt-1 mb-8 text-muted-foreground">
        They appear in the crew section and as a stylist option when booking.
      </p>

      <TeamForm />
    </>
  );
}
