/**
 * Seed services, team and FAQ from `supabase/seed/content.json`.
 *
 * Idempotent on the natural keys the fixtures already carried (`svc-…`,
 * `team-…`, `faq-…`), which is why those ids were kept rather than
 * regenerated: booking requests reference service ids, and re-seeding must
 * correct rows rather than orphan them.
 *
 *   bun run seed:content
 */
import { readFileSync } from "node:fs";

import { createClient } from "@supabase/supabase-js";

type SeedService = {
  id: string;
  name: string;
  description?: string;
  price: number;
  priceTo?: number;
  duration?: number;
  audience?: string;
};

type SeedCategory = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  services: SeedService[];
};

type SeedTeam = {
  id: string;
  name: string;
  role: string;
  bio: string;
  since: number;
  image: string;
};

type SeedFaq = { id: string; question: string; answer: string };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { serviceCategories, team, faqs } = JSON.parse(
  readFileSync("supabase/seed/content.json", "utf8"),
) as { serviceCategories: SeedCategory[]; team: SeedTeam[]; faqs: SeedFaq[] };

async function main() {
  const categoryRows = serviceCategories.map((category, index) => ({
    slug: category.slug,
    name: category.name,
    description: category.description,
    icon: category.icon,
    position: index,
  }));

  const { error: categoryError } = await supabase
    .from("service_categories")
    .upsert(categoryRows, { onConflict: "slug" });
  if (categoryError) throw categoryError;

  const serviceRows = serviceCategories.flatMap((category) =>
    category.services.map((service, index) => ({
      id: service.id,
      category_slug: category.slug,
      name: service.name,
      description: service.description ?? null,
      price: service.price,
      price_to: service.priceTo ?? null,
      duration: service.duration ?? null,
      audience: service.audience ?? null,
      position: index,
    })),
  );

  const { error: serviceError } = await supabase
    .from("services")
    .upsert(serviceRows, { onConflict: "id" });
  if (serviceError) throw serviceError;

  const { error: teamError } = await supabase.from("team_members").upsert(
    team.map((member, index) => ({
      id: member.id,
      name: member.name,
      role: member.role,
      bio: member.bio,
      since: member.since,
      image: member.image,
      position: index,
    })),
    { onConflict: "id" },
  );
  if (teamError) throw teamError;

  const { error: faqError } = await supabase.from("faqs").upsert(
    faqs.map((faq, index) => ({
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      position: index,
    })),
    { onConflict: "id" },
  );
  if (faqError) throw faqError;

  console.log(
    `service categories: ${categoryRows.length}\nservices:           ${serviceRows.length}\nteam:               ${team.length}\nfaqs:               ${faqs.length}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
