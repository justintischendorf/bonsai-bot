// Gruppierte Fläche, wie eine "inset grouped" Liste unter iOS
export const SURFACE = "rounded-3xl bg-surface";

// Zeile in einer gruppierten Fläche, mit Haarlinie zur vorherigen Zeile
export const LIST_ROW =
  "not-first:hairline-top flex min-h-11 items-center gap-3 px-4 py-2.5";

// Quadratische Kachel mit Symbol, wie die Symbole in den Einstellungen
export const ICON_TILE =
  "flex size-8 shrink-0 items-center justify-center rounded-lg bg-tint text-on-tint [&_svg]:size-4.5";

// Kleine Kapsel für Status und Zähler
export const CAPSULE =
  "inline-flex min-h-7 items-center gap-1.5 rounded-full bg-fill-tertiary px-2.5 text-footnote font-medium text-label-secondary";

// Platzhalter, solange kein Cover oder Video da ist
export const PLACEHOLDER = "bg-fill-tertiary text-label-tertiary";

// Zeile in einer Warteschlange: Griff und Cover links, die Haarlinie zur
// vorherigen Zeile beginnt wie unter iOS erst beim Text
export const QUEUE_ROW = "group/row flex shrink-0 items-stretch gap-3 pl-2";

export const QUEUE_ROW_CONTENT =
  "flex min-h-16 min-w-0 flex-1 items-center gap-1 py-2.5 pr-2 group-not-first/row:hairline-top";
