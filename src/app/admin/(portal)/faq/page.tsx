import type { Metadata } from "next";

import { FaqEditor } from "@/components/admin/faq-editor";
import { listAdminFaqs } from "@/features/admin/content-queries";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = { title: "FAQ" };

export default async function AdminFaqPage() {
  const faqs = await listAdminFaqs();

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">FAQ</h1>
      <p className="mt-1 text-muted-foreground">
        {pluralize(faqs.length, "question")} on the salon home page.
      </p>

      {/*
        Worth saying plainly: this list is also the FAQPage structured data, so
        an edit here changes what Google shows in search results.
      */}
      <p className="mt-4 max-w-2xl rounded-lg border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
        These questions are also the site&rsquo;s FAQ rich result, which Google can show
        directly in search. Editing one changes the page and the search listing
        together, so keep answers accurate and self-contained.
      </p>

      <FaqEditor faqs={faqs} />
    </>
  );
}
