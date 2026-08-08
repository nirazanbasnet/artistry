# Photography

Every image slot is filled with a curated **Unsplash** photograph, downloaded
as WebP at the exact crop each slot needs. Total weight is under 6 MB across
68 images.

## Licence

All of these are Unsplash-licence photos: free to use commercially, no
attribution required. Unsplash+ (paid) photos were deliberately excluded — the
download pipeline verified each one was freely licensed before keeping it, so
nothing here carries a subscription obligation.

That said, these are **stock photographs of other people's salons, jewellery
and children**. They are here so the layout can be reviewed honestly, not
because they are right for the business.

## Replacing them with real work

Every path follows one of two conventions:

| Kind | Path |
| --- | --- |
| Product | `/images/<brand>/<product-slug>.webp` |
| Section | `/images/<brand>/<descriptive-name>.webp` |

Drop a new `.webp` at the same path and it appears — no code change. Nothing
imports these by anything other than path, and `<Photo>` owns the aspect ratio
at the call site, so a differently-proportioned replacement crops rather than
reflowing the page.

Export at roughly 2× the display width, quality 78–82.

### Shot list, in priority order

1. **Hero collage** (`salon/hero-nail-detail`, `hero-colour`, `hero-chair`) —
   the first thing anyone sees, and the only place stock is really obvious.
2. **Team portraits** (`salon/team-*.webp`, 5:6) — these are strangers right
   now. Four real portraits change the whole page's credibility.
3. **Salon interior** (`salon/proof-salon-floor` 16:7, `about-salon-interior`
   4:3, `promo-morning-light` 16:7). The promo banner carries type across its
   bottom-left third — keep that area uncluttered.
4. **Products** — one flat, evenly lit shot per SKU, consistent ground across
   the range. Blingg's sit on a dark surface; shoot to match or cut out.
5. **Category and review details** — lowest priority, easiest to live with.

## Consent

Team portraits and client photographs need written permission before going on
a public site. That applies doubly to Artistry Kids Wear: a child's image needs
a parent's consent on record, not a verbal yes in the salon.
