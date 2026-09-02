"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ACCEPT_ATTRIBUTE,
  deleteProductImage,
  uploadProductImage,
} from "@/features/admin/storage";
import { resolveImageUrl } from "@/lib/images";
import type { Brand } from "@/types/brand";

/**
 * Product imagery: upload, order, remove.
 *
 * Order is meaningful — the first image is the card image everywhere on the
 * storefront — so the UI says so and moving is a first-class action rather
 * than drag-only. Drag reordering would exclude anyone not using a mouse, and
 * these are arrow buttons a keyboard reaches for free.
 *
 * Removing an image deletes the Storage object too. Without that the bucket
 * accumulates files nothing references and nobody ever audits.
 */
export function ImageUploader({
  brand,
  slug,
  images,
  onChange,
}: {
  brand: Brand;
  slug: string;
  images: string[];
  onChange: (next: string[]) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;

    setBusy(true);
    const accepted: string[] = [];
    const failures: string[] = [];

    for (const [index, file] of Array.from(files).entries()) {
      setStatus(`Uploading ${index + 1} of ${files.length}…`);
      const result = await uploadProductImage(file, brand, slug);
      if (result.ok) accepted.push(result.path);
      else failures.push(result.message);
    }

    // A partial failure keeps whatever succeeded. Losing four good uploads
    // because the fifth was a 12MB PNG would be its own bug.
    if (accepted.length) onChange([...images, ...accepted]);

    setStatus(
      failures.length
        ? failures.join(" ")
        : `${accepted.length} image${accepted.length === 1 ? "" : "s"} uploaded.`,
    );
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function remove(index: number) {
    const path = images[index];
    onChange(images.filter((_, i) => i !== index));
    setStatus("Image removed.");
    await deleteProductImage(path);
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;

    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    setStatus(`Image moved to position ${target + 1}.`);
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium">Images</legend>
      <p className="text-xs text-subtle">
        The first image is the one shown on the product card. WebP, JPEG, PNG or
        AVIF, up to 5MB each.
      </p>

      {images.length ? (
        <ul className="flex flex-wrap gap-3">
          {images.map((path, index) => (
            <li
              key={`${path}-${index}`}
              className="flex w-32 flex-col gap-1 rounded-lg border border-border p-2"
            >
              <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
                <Image
                  src={resolveImageUrl(path)}
                  alt=""
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </div>

              <p className="text-center text-xs text-subtle">
                {index === 0 ? "Card image" : `Image ${index + 1}`}
              </p>

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowLeft aria-hidden />
                  <span className="sr-only">{`Move image ${index + 1} earlier`}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={index === images.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowRight aria-hidden />
                  <span className="sr-only">{`Move image ${index + 1} later`}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => remove(index)}
                >
                  <X aria-hidden />
                  <span className="sr-only">{`Remove image ${index + 1}`}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex items-center gap-3">
        {/*
          A real <label for> rather than a styled div: the file input keeps its
          own accessible name and keyboard behaviour, and the name does not
          change while an upload is in flight — progress is announced from the
          status region instead.
        */}
        <label
          htmlFor={inputId}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-pill border border-border px-4 text-[0.8125rem] font-medium transition-colors duration-(--duration-fast) hover:border-foreground/35 hover:bg-accent"
        >
          <Upload className="size-4" aria-hidden />
          Add images
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          disabled={busy}
          onChange={(event) => handleFiles(event.target.files)}
          className="sr-only"
        />
      </div>

      <p role="status" aria-live="polite" className="min-h-4 text-xs text-muted-foreground">
        {status}
      </p>
    </fieldset>
  );
}
