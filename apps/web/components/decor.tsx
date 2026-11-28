import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

export function LiveDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative flex size-2 shrink-0", className)}
    >
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-system-green opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-2 rounded-full bg-system-green" />
    </span>
  );
}

// Hervorgehobener Begriff im Fließtext: stärker und in Label-Farbe, nicht
// in der Akzentfarbe, die für Bedienelemente reserviert ist
export function Emphasis({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-label">{children}</strong>;
}

export function SectionHeading({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2 id={id} className="text-title-2 font-bold">
        {title}
      </h2>
      {children && (
        <p className="text-subheadline text-label-secondary">{children}</p>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  children,
  actions,
}: {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="flex max-w-2xl min-w-0 flex-col gap-2">
        <h1 className="text-large-title font-bold">{title}</h1>
        {children && (
          <p className="text-body text-pretty text-label-secondary">
            {children}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
          {actions}
        </div>
      )}
    </header>
  );
}
