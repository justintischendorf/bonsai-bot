import {
  Gamepad2,
  LayoutGrid,
  type LucideIcon,
  Radio,
  TvMinimalPlay,
} from "lucide-react";

export type Section = {
  href: string;
  title: string;
  Icon: LucideIcon;
};

export const SECTIONS: Section[] = [
  { href: "/dashboard", title: "Dashboard", Icon: LayoutGrid },
  { href: "/wishlist", title: "Wunschliste", Icon: Gamepad2 },
  { href: "/bonsai-fm", title: "Bonsai FM", Icon: Radio },
  { href: "/bonsai-watch", title: "Bonsai Watch", Icon: TvMinimalPlay },
];
