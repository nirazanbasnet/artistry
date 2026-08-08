import { Star } from "lucide-react";

import { AddToCart } from "@/components/commerce/add-to-cart";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Photo } from "@/components/ui/photo";
import { formatPrice } from "@/lib/format";
import type { Brand } from "@/types/brand";
import type { Product } from "@/types/catalog";

/**
 * Product detail, shared by all three storefronts.
 *
 * The gallery, the copy block and the related rail are identical everywhere;
 * only the route shapes differ, which is what `hrefFor` and `cartHref` carry.
 */
export function ProductDetail({
  product,
  brand,
  cartHref,
  related,
  hrefFor,
  categoryName,
}: {
  product: Product;
  brand: Brand;
  cartHref: string;
  related: Product[];
  hrefFor: (product: Product) => string;
  categoryName?: string;
}) {
  const reduced = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <>
      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          {/* One photograph per product for now, so there is no thumbnail
              rail — four placeholder squares under a real image read as a
              broken gallery rather than an honest single shot. */}
          <Photo
            src={product.images[0]}
            alt={product.name}
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-4/5 w-full self-start rounded-xl"
          />

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              {categoryName ? (
                <p className="text-xs tracking-[0.2em] text-subtle uppercase">
                  {categoryName}
                </p>
              ) : null}

              <h1 className="font-display text-[clamp(1.875rem,4vw,2.75rem)] leading-tight">
                {product.name}
              </h1>

              <p className="text-[1.0625rem] text-muted-foreground">{product.tagline}</p>

              {product.rating ? (
                <p className="flex items-center gap-2 text-sm">
                  <span className="flex gap-0.5 text-brand-c" aria-hidden>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={
                          i < Math.round(product.rating!)
                            ? "size-3.5 fill-current"
                            : "size-3.5 opacity-30"
                        }
                      />
                    ))}
                  </span>
                  <span className="sr-only">
                    Rated {product.rating} out of 5 from {product.reviewCount} reviews
                  </span>
                  <span aria-hidden className="text-muted-foreground">
                    {product.rating.toFixed(1)} · {product.reviewCount} reviews
                  </span>
                </p>
              ) : null}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl text-primary">
                {formatPrice(product.price)}
              </span>
              {reduced ? (
                <span className="text-lg text-subtle line-through">
                  {formatPrice(product.compareAtPrice!)}
                </span>
              ) : null}
            </div>

            <p className="leading-relaxed text-muted-foreground">{product.description}</p>

            <AddToCart product={product} brand={brand} cartHref={cartHref} />

            <div className="border-t border-border pt-6">
              <h2 className="text-xs tracking-[0.2em] text-subtle uppercase">Details</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                {product.details.map((detail) => (
                  <li key={detail} className="flex gap-2.5">
                    <span className="mt-2 size-1 shrink-0 rounded-pill bg-primary" aria-hidden />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>

            <p className="rounded-lg bg-muted p-4 text-xs leading-relaxed text-muted-foreground">
              No payment is taken online. Place the order and we email you to arrange
              eSewa, Khalti, bank transfer or cash — then it ships or waits at the counter.
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="container-page pb-16 lg:pb-24">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)]">
            You might also like
          </h2>
          <ProductGrid products={related} hrefFor={hrefFor} className="mt-8" />
        </section>
      ) : null}
    </>
  );
}
