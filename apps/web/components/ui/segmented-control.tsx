"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

// Segmented Control nach den HIG, technisch eine Radio-Gruppe
export function SegmentedControl({
  className,
  options,
  ...props
}: Omit<RadioGroupPrimitive.Props, "children"> & {
  options: { value: string; label: ReactNode }[];
}) {
  return (
    <RadioGroupPrimitive
      data-slot="segmented-control"
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-0.5 rounded-xl bg-fill-tertiary p-0.5",
        className,
      )}
      {...props}
    >
      {options.map(({ value, label }) => (
        <RadioPrimitive.Root
          key={value}
          value={value}
          className="flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[0.625rem] px-3 text-subheadline font-medium text-label transition-[background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-tint/40 data-checked:bg-surface data-checked:font-semibold data-checked:shadow-[0_3px_8px_rgb(0_0_0/0.12),0_3px_1px_rgb(0_0_0/0.04)] dark:data-checked:bg-fill pointer-coarse:h-10 [&_svg]:size-4"
        >
          {label}
        </RadioPrimitive.Root>
      ))}
    </RadioGroupPrimitive>
  );
}
