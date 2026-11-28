"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SECTIONS } from "@/lib/sections";
import { cn } from "@/lib/utils";

// Tab-Leiste oben in der Navigationsleiste, ab Tablet-Breite
export function TopTabs({ className }: { className?: string }) {
  const currentPath = usePathname();

  return (
    <nav aria-label="Bereiche" className={className}>
      <ul className="flex items-center gap-1 rounded-full bg-fill-tertiary p-1">
        {SECTIONS.map(({ href, title, Icon }) => {
          const isCurrent = currentPath === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-full px-3.5 text-subheadline font-medium whitespace-nowrap text-label-secondary transition-colors outline-none hover:text-label focus-visible:ring-4 focus-visible:ring-tint/40 lg:px-4",
                  isCurrent &&
                    "bg-surface font-semibold text-tint shadow-[0_1px_3px_rgb(0_0_0/0.12)] hover:text-tint dark:bg-fill",
                )}
              >
                <Icon className="size-4.5 shrink-0" aria-hidden />
                {title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// Tab-Leiste am unteren Rand, auf dem Handy
export function BottomTabBar({ className }: { className?: string }) {
  const currentPath = usePathname();

  return (
    <nav
      aria-label="Bereiche"
      className={cn(
        "material fixed inset-x-0 bottom-0 z-40 border-t border-separator pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      <ul className="mx-auto grid h-14 max-w-lg grid-cols-4">
        {SECTIONS.map(({ href, title, Icon }) => {
          const isCurrent = currentPath === href;
          return (
            <li key={href} className="flex">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 text-caption-2 font-medium text-label-secondary outline-none focus-visible:bg-fill-quaternary",
                  isCurrent && "text-tint",
                )}
              >
                <Icon
                  className="size-6"
                  strokeWidth={isCurrent ? 2.25 : 1.75}
                  aria-hidden
                />
                <span className="max-w-full truncate px-0.5">{title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
