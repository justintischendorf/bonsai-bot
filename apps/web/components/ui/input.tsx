import { Input as InputPrimitive } from "@base-ui/react/input";
import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl bg-fill-tertiary px-3.5 text-body text-label transition-shadow outline-none placeholder:text-label-tertiary focus-visible:ring-4 focus-visible:ring-tint/40 disabled:pointer-events-none disabled:opacity-40 aria-invalid:ring-2 aria-invalid:ring-system-red",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
