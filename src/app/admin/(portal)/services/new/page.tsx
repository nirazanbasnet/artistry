import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServiceForm } from "@/components/forms/service-form";
import { listAdminServiceCategories } from "@/features/admin/content-queries";

export const metadata: Metadata = { title: "New service" };

export default async function NewServicePage() {
  const categories = await listAdminServiceCategories();

  if (categories.length === 0) notFound();

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">New service</h1>
      <p className="mt-1 mb-8 text-muted-foreground">
        It appears on the menu and in the booking form&rsquo;s service list.
      </p>

      <ServiceForm categories={categories} />
    </>
  );
}
