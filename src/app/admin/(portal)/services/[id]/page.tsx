import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServiceForm } from "@/components/forms/service-form";
import {
  getAdminService,
  listAdminServiceCategories,
} from "@/features/admin/content-queries";
import type { ServiceInput } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [service, categories] = await Promise.all([
    getAdminService(id),
    listAdminServiceCategories(),
  ]);

  if (!service) notFound();

  const values: ServiceInput = {
    id: service.id,
    categorySlug: service.category_slug,
    name: service.name,
    description: service.description ?? "",
    price: service.price,
    ...(service.price_to !== null ? { priceTo: service.price_to } : {}),
    ...(service.duration !== null ? { duration: service.duration } : {}),
    ...(service.audience
      ? { audience: service.audience as ServiceInput["audience"] }
      : {}),
    position: service.position,
    isActive: service.is_active,
  };

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{service.name}</h1>
      <p className="mt-1 mb-8 text-muted-foreground">
        Changes appear on the services page and the booking form immediately.
      </p>

      <ServiceForm categories={categories} service={values} />
    </>
  );
}
