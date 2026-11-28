import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Button-Stile nach den HIG: gefüllt für die wichtigste Aktion, getönt und
// grau für weitere Aktionen, plain für Aktionen in Listen und Leisten.
// Jede Größe hat auf Touch-Geräten eine Tap-Fläche von mindestens 44 px.
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap outline-none select-none transition-[background-color,color,opacity] duration-150 focus-visible:ring-4 focus-visible:ring-tint/40 active:opacity-70 disabled:pointer-events-none disabled:opacity-40 aria-invalid:ring-4 aria-invalid:ring-system-red/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125em]",
  {
    variants: {
      variant: {
        default: "bg-tint text-on-tint hover:bg-tint/88",
        tinted: "bg-tint/15 text-tint hover:bg-tint/22",
        secondary:
          "bg-fill-tertiary text-label hover:bg-fill-secondary aria-expanded:bg-fill-secondary",
        outline:
          "bg-fill-tertiary text-label hover:bg-fill-secondary aria-expanded:bg-fill-secondary",
        ghost:
          "text-label-secondary hover:bg-fill-quaternary hover:text-label aria-expanded:bg-fill-quaternary",
        plain: "text-tint hover:bg-tint/10",
        destructive:
          "bg-system-red/15 text-system-red hover:bg-system-red/22 focus-visible:ring-system-red/30",
        "destructive-filled":
          "bg-system-red text-white hover:bg-system-red/88 focus-visible:ring-system-red/30",
        link: "rounded-md px-0 font-medium text-tint hover:underline underline-offset-4",
      },
      size: {
        default: "h-11 gap-2 px-5 text-subheadline",
        lg: "h-12.5 gap-2 px-6 text-body",
        sm: "h-8 gap-1.5 px-3.5 text-footnote pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0",
        xs: "h-7 gap-1 px-2.5 text-caption-1 pointer-coarse:after:absolute pointer-coarse:after:-inset-2",
        icon: "size-11",
        "icon-lg": "size-14 [&_svg:not([class*='size-'])]:size-6",
        "icon-sm":
          "size-8 pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 after:absolute after:-inset-2 [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
