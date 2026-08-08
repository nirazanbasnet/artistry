import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * A photograph in a fixed-ratio slot.
 *
 * The caller owns the aspect ratio and the corner radius via `className`; this
 * fills whatever box that makes. Keeping the ratio at the call site is what
 * lets a section reserve the right space before anyone knows which photo
 * will land in it — so swapping artwork never reflows the page.
 *
 * `sizes` matters more than it looks. Without it `next/image` assumes the
 * image is full-viewport-width and serves a needlessly large file to every
 * card in a four-column grid.
 */
export function Photo({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  priority,
  quality = 78,
}: {
  src: string;
  /** Empty string marks the image as decorative — the surrounding copy says it. */
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={quality}
        className="object-cover"
      />
    </div>
  );
}
