import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Buttons are pills across all three storefronts — the reference composition's
 * signature shape, and the one control that stays constant while the palette
 * underneath it swaps.
 *
 * Blingg's dark surface arrives through `[data-brand="blingg"]` re-declaring
 * the same tokens, so `bg-primary` is champagne gold there without any variant
 * knowing it — which is why the stock `dark:` overrides are dropped here.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill font-medium whitespace-nowrap outline-none transition-colors duration-(--duration-fast) ease-out-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Brand fill — rose, gold, coral. Always AA against its foreground. */
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        /** The reference's hero CTA: near-black pill on a light ground. */
        ink: "bg-secondary text-secondary-foreground hover:bg-secondary/88",
        outline:
          "border border-border bg-transparent text-foreground hover:border-foreground/35 hover:bg-accent",
        soft: "bg-muted text-foreground hover:bg-accent",
        ghost: "text-foreground hover:bg-accent",
        link: "h-auto rounded-none p-0 text-primary underline-offset-4 hover:underline",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
      },
      size: {
        sm: "h-9 px-4 text-[0.8125rem]",
        default: "h-11 px-6 text-sm",
        lg: "h-13 px-8 text-[0.9375rem]",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
