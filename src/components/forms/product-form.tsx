"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ImageUploader } from "@/components/admin/image-uploader";
import { SelectField } from "@/components/admin/select-field";
import { ToggleField } from "@/components/admin/toggle-field";
import { OptionListField } from "@/components/admin/option-list-field";
import { StringListField } from "@/components/admin/string-list-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProduct, updateProduct } from "@/features/admin/product-actions";
import type { AdminCategory } from "@/features/admin/product-queries";
import {
  productSchema,
  type ProductFormValues,
  type ProductInput,
} from "@/lib/validation";
import type { Brand } from "@/types/brand";

/**
 * Create and edit, one form.
 *
 * The slug follows the name until someone edits the slug, then it stops —
 * silently rewriting a slug an editor typed would change a live URL out from
 * under them.
 */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function ProductForm({
  brand,
  categories,
  product,
}: {
  brand: Brand;
  categories: AdminCategory[];
  product?: { id: string } & ProductInput;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [slugTouched, setSlugTouched] = useState(Boolean(product));

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: product ?? {
      brand,
      slug: "",
      name: "",
      tagline: "",
      description: "",
      price: 0,
      categorySlug: categories[0]?.slug ?? "",
      images: [],
      badges: [],
      inStock: true,
      options: [],
      details: [],
      isActive: true,
      position: 0,
    },
  });

  const slug = watch("slug");

  function onSubmit(values: ProductInput) {
    startTransition(async () => {
      const result = product
        ? await updateProduct(product.id, values)
        : await createProduct(values);

      if (!result.ok) {
        const entries = Object.entries(result.fieldErrors ?? {});
        for (const [field, messages] of entries) {
          setError(field as keyof ProductFormValues, { message: messages[0] });
        }
        // Take a keyboard user to the problem, not just tell them there is one.
        if (entries[0]) setFocus(entries[0][0] as keyof ProductFormValues);
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push(`/admin/products?brand=${values.brand}`);
      router.refresh();
    });
  }

  /** Focus the first invalid control when the client-side schema rejects. */
  function onInvalid(formErrors: Record<string, unknown>) {
    const first = Object.keys(formErrors)[0];
    if (first) setFocus(first as keyof ProductFormValues);
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="mt-6 flex max-w-3xl flex-col gap-6"
    >
      <input type="hidden" {...register("brand")} />

      <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6">
        <h2 className="text-base font-semibold tracking-tight">The basics</h2>

        <Field label="Name" required error={errors.name?.message}>
          {(props) => (
            <Input
              {...props}
              {...register("name", {
                onChange: (event) => {
                  if (!slugTouched) {
                    setValue("slug", slugify(event.target.value), {
                      shouldValidate: false,
                    });
                  }
                },
              })}
            />
          )}
        </Field>

        <Field
          label="Slug"
          required
          hint={`The product URL: /${brand === "salon" ? "shop" : `${brand}/products`}/${slug || "…"}`}
          error={errors.slug?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register("slug", { onChange: () => setSlugTouched(true) })}
            />
          )}
        </Field>

        <Field
          label="Tagline"
          hint="One line, shown on the product card."
          error={errors.tagline?.message}
        >
          {(props) => <Input {...props} {...register("tagline")} />}
        </Field>

        <Field label="Description" error={errors.description?.message}>
          {(props) => <Textarea {...props} {...register("description")} rows={5} />}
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
      </section>

      <section className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6">
        <h2 className="text-base font-semibold tracking-tight">Price and stock</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price (Rs.)" required error={errors.price?.message}>
            {(props) => (
              <Input
                {...props}
                {...register("price", { valueAsNumber: true })}
                type="number"
                inputMode="numeric"
                step={1}
                min={0}
              />
            )}
          </Field>

          <Field
            label="Was (Rs.)"
            hint="Leave empty unless the item is reduced."
            error={errors.compareAtPrice?.message}
          >
            {(props) => (
              <Input
                {...props}
                {...register("compareAtPrice", {
                  setValueAs: (value) =>
                    value === "" || value === null ? undefined : Number(value),
                })}
                type="number"
                inputMode="numeric"
                step={1}
                min={0}
              />
            )}
          </Field>
        </div>

        <div className="flex flex-col gap-3">
          <Controller
            control={control}
            name="inStock"
            render={({ field }) => (
              <ToggleField
                label="In stock"
                description="Out-of-stock products still show, but sink to the bottom and cannot be ordered."
                checked={field.value ?? true}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <ToggleField
                label="Show on the storefront"
                description="Switch this off to archive. Past orders keep their record of the product."
                checked={field.value ?? true}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <Field
          label="Position"
          hint="Lower numbers come first in the featured order."
          error={errors.position?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register("position", { valueAsNumber: true })}
              type="number"
              step={1}
              min={0}
              className="max-w-32"
            />
          )}
        </Field>
      </section>

      <section className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6">
        <h2 className="text-base font-semibold tracking-tight">Presentation</h2>

        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <ImageUploader
              brand={brand}
              slug={slug || "product"}
              images={field.value ?? []}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          control={control}
          name="badges"
          render={({ field }) => (
            <StringListField
              legend="Badges"
              hint="Short labels on the card corner, e.g. “New” or “Bestseller”."
              values={field.value ?? []}
              onChange={field.onChange}
              placeholder="Salon favourite"
              addLabel="Add badge"
            />
          )}
        />

        <Controller
          control={control}
          name="details"
          render={({ field }) => (
            <StringListField
              legend="Details"
              hint="Bullet points on the product page: materials, volume, care."
              values={field.value ?? []}
              onChange={field.onChange}
              placeholder="Sulphate and paraben free"
              addLabel="Add detail"
            />
          )}
        />

        <Controller
          control={control}
          name="options"
          render={({ field }) => (
            <OptionListField options={field.value ?? []} onChange={field.onChange} />
          )}
        />
      </section>

      <div className="flex gap-3">
        <Button type="submit" variant="ink" disabled={pending}>
          {pending ? "Saving…" : product ? "Save changes" : "Create product"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
