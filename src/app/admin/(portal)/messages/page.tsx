import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Mail, MailCheck, Phone } from "lucide-react";

import { EmptyState } from "@/components/admin/empty-state";
import { HandledToggle } from "@/components/admin/inbox-controls";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { listMessages } from "@/features/admin/inbox-queries";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

const SUBJECT_LABEL: Record<string, string> = {
  booking: "Booking",
  products: "Products",
  bridal: "Bridal",
  other: "Other",
};

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const { show } = await searchParams;
  const unhandledOnly = show !== "all";

  const messages = await listMessages(unhandledOnly);

  const tabs = [
    { href: "/admin/messages", label: "Needs a reply", active: unhandledOnly },
    { href: "/admin/messages?show=all", label: "All messages", active: !unhandledOnly },
  ];

  return (
    <>
      <PageHeader
        title="Messages"
        description="Sent from the contact form. Replying by email reaches the customer directly."
      />

      <nav aria-label="Filter" className="mt-6 flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm transition-colors duration-(--duration-fast)",
              tab.active
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <div className="mt-5">
        {messages.length === 0 ? (
          <EmptyState
            icon={unhandledOnly ? MailCheck : Mail}
            title={unhandledOnly ? "Nothing waiting" : "No messages yet"}
            description={
              unhandledOnly
                ? "Every message has been handled. New ones from the contact form appear here."
                : "Messages sent through the contact form land here, and the salon is emailed a copy."
            }
            action={
              unhandledOnly ? (
                <Link
                  href="/admin/messages?show=all"
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  View all messages
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {messages.map((message) => (
                <li
                  key={message.id}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-medium">{message.name}</h2>
                        <StatusBadge
                          label={SUBJECT_LABEL[message.subject] ?? message.subject}
                          tone="active"
                        />
                        {message.handled_at ? (
                          <StatusBadge label="Handled" tone="done" />
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-subtle">
                        {message.reference} ·{" "}
                        {new Date(message.created_at).toLocaleString("en-GB", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <HandledToggle
                      id={message.id}
                      handled={Boolean(message.handled_at)}
                      subject={`${message.name}, ${message.reference}`}
                    />
                  </div>

                  <p className="mt-4 max-w-[70ch] text-sm leading-relaxed whitespace-pre-wrap">
                    {message.message}
                  </p>

                  {message.email_error ? (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-destructive">
                      <AlertTriangle className="size-3.5" strokeWidth={2} aria-hidden />
                      The copy to the salon failed to send.
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-4 border-t border-border pt-3 text-sm">
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: your message ${message.reference}`)}`}
                      className="flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
                    >
                      <Mail className="size-3.5" strokeWidth={1.75} aria-hidden />
                      {message.email}
                    </a>
                    {message.phone ? (
                      <a
                        href={`tel:${message.phone.replace(/\s/g, "")}`}
                        className="flex items-center gap-1.5 text-muted-foreground underline-offset-4 hover:underline"
                      >
                        <Phone className="size-3.5" strokeWidth={1.75} aria-hidden />
                        {message.phone}
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-xs text-subtle">
              {pluralize(messages.length, "message")}
              {unhandledOnly ? " waiting for a reply" : ""}.
            </p>
          </>
        )}
      </div>
    </>
  );
}
