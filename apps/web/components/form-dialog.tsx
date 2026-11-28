import { ArrowUpRight } from "lucide-react";
import { type ComponentProps, type ComponentType, type ReactNode } from "react";

import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormDialogHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <DialogHeader className="gap-2">
      <DialogTitle>{title}</DialogTitle>
      {children && <DialogDescription>{children}</DialogDescription>}
    </DialogHeader>
  );
}

export function IconField({
  id,
  label,
  Icon,
  href,
  hrefLabel,
  ...inputProps
}: {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  href?: string;
  hrefLabel?: string;
} & Omit<ComponentProps<typeof Input>, "id">) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-5 items-center justify-between gap-2 px-1">
        <Label htmlFor={id}>{label}</Label>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-3 flex items-center gap-0.5 rounded-md py-3 text-footnote font-medium text-tint outline-none hover:underline focus-visible:ring-4 focus-visible:ring-tint/40"
          >
            {hrefLabel ?? "Öffnen"}
            <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-label-secondary" />
        <Input id={id} className="pl-10.5" {...inputProps} />
      </div>
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-footnote text-label-secondary">
      <span className="h-px flex-1 bg-separator" />
      oder
      <span className="h-px flex-1 bg-separator" />
    </div>
  );
}

export function FormDialogFooter({ children }: { children: ReactNode }) {
  return <DialogFooter className="*:max-sm:w-full">{children}</DialogFooter>;
}
