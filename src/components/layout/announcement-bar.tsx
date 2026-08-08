import { Clock, MapPin, Phone } from "lucide-react";

import { siteConfig } from "@/config/site";

/**
 * The thin strip above the header in the reference — hours, location, phone.
 * Hidden below `lg`, where it would eat a third of the first screen; the same
 * details reappear in the mobile nav sheet and the footer.
 */
export function AnnouncementBar() {
  return (
    <div className="hidden border-b border-border bg-secondary text-secondary-foreground lg:block">
      <div className="container-page flex h-10 items-center justify-between text-xs">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <Clock className="size-3.5 opacity-70" aria-hidden />
            {siteConfig.hours[0].days} · {siteConfig.hours[0].time}
          </span>
          <span className="flex items-center gap-2">
            <MapPin className="size-3.5 opacity-70" aria-hidden />
            {siteConfig.address.street}
          </span>
        </div>

        <a
          href={siteConfig.phoneHref}
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
        >
          <Phone className="size-3.5 opacity-70" aria-hidden />
          {siteConfig.phone}
        </a>
      </div>
    </div>
  );
}
