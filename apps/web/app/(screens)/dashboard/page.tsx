"use client";

import { useGSAP } from "@gsap/react";
import { Ghost } from "ghostlyjs";
import gsap from "gsap";
import {
  ChevronRight,
  Gamepad2,
  type LucideIcon,
  Users,
  Wifi,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useRef } from "react";

import bonsaiBotTitle from "@/assets/logos/bonsai-bot-title.svg";
import { BonsaiLogo } from "@/components/bonsai-logo";
import { LiveDot, SectionHeading } from "@/components/decor";
import MemberCard from "@/components/member-card";
import NowPlaying from "@/components/now-playing";
import NowWatching from "@/components/now-watching";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { useDiscordMemberInfo } from "@/hooks/use-discord-member-info";
import { useLimitVisibleItems } from "@/hooks/use-limit-visible-items";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useMusicQueue } from "@/hooks/use-music-queue";
import { useWatchLive, useWatchQueue } from "@/hooks/use-watch-queue";
import { useWishlist } from "@/hooks/use-wishlist";
import { SECTIONS } from "@/lib/sections";
import { CAPSULE, ICON_TILE, SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const MAX_VISIBLE_MEMBERS = 10;
const MAX_VISIBLE_MEMBERS_MOBILE = 4;
const MAX_VISIBLE_MEMBERS_DESKTOP = 16;
const MAX_STACKED_AVATARS = 5;
const MAX_TOP_GAMES = 3;

function StatCard({
  label,
  value,
  Icon,
  isLoading,
  highlight,
  children,
}: {
  label: string;
  value: number;
  Icon: LucideIcon;
  isLoading: boolean;
  highlight?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        SURFACE,
        "flex min-w-0 flex-col justify-between gap-3 p-4 sm:min-h-40 sm:gap-5 sm:p-5",
      )}
    >
      <dt className="flex min-w-0 items-center gap-1.5 text-footnote font-semibold text-label-secondary">
        <Icon className="size-4 shrink-0 max-sm:hidden" aria-hidden />
        <span className="truncate">{label}</span>
      </dt>
      <dd className="flex items-end justify-between gap-4">
        <Ghost name="discord-server-stat" isLoading={isLoading}>
          <span
            className={cn(
              "text-title-1 font-bold tabular-nums sm:text-large-title",
              highlight && "text-tint",
            )}
          >
            {value}
          </span>
        </Ghost>
        {!isLoading && <div className="min-w-0 max-sm:hidden">{children}</div>}
      </dd>
    </div>
  );
}

function SectionRow({
  href,
  title,
  description,
  status,
  isActive,
  Icon,
}: {
  href: string;
  title: string;
  description: string;
  status: string | null;
  isActive: boolean;
  Icon: LucideIcon;
}) {
  return (
    <li className="group/row flex">
      <Link
        href={href}
        className="flex flex-1 items-center gap-3 pl-4 outline-none hover:bg-fill-quaternary focus-visible:bg-fill-quaternary active:bg-fill-tertiary"
      >
        <span className={ICON_TILE}>
          <Icon aria-hidden />
        </span>
        <div className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 pr-4 group-not-first/row:hairline-top">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 className="text-body font-medium">{title}</h3>
            <p className="truncate text-footnote text-label-secondary">
              {description}
            </p>
          </div>
          <Ghost name="dashboard-page-status" isLoading={status === null}>
            <span className={cn(CAPSULE, "max-w-[45%] shrink-0 max-sm:hidden")}>
              {isActive ? (
                <LiveDot />
              ) : (
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full bg-label-tertiary"
                />
              )}
              <span className="min-w-0 truncate">{status}</span>
            </span>
          </Ghost>
          <ChevronRight
            className="size-5 shrink-0 text-label-tertiary"
            aria-hidden
          />
        </div>
      </Link>
    </li>
  );
}

function playbackStatus(
  playback: { paused: boolean; current: { title: string } | null } | undefined,
  idleText: string,
) {
  if (!playback) return null;
  if (!playback.current) return idleText;
  return `${playback.paused ? "Pausiert" : "Läuft"}: ${playback.current.title}`;
}

export default function DashboardPage() {
  const {
    data: serverMembersResponse,
    isLoading: isDiscordServerMembersLoading,
  } = useDiscordMemberInfo();

  const serverMembers = serverMembersResponse?.data?.members.toSorted(
    (a, b) => Number(b.online) - Number(a.online),
  );
  const isMobile = useMediaQuery("(max-width: 639px)");
  // Ab lg füllt die Liste die Höhe der Statistik-Kacheln und scrollt nur,
  // wenn mehr Mitglieder da sind, als hineinpassen
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const maxVisibleMembers = isMobile
    ? MAX_VISIBLE_MEMBERS_MOBILE
    : MAX_VISIBLE_MEMBERS;
  const memberListRef = useLimitVisibleItems(
    isDesktop ? Number.POSITIVE_INFINITY : maxVisibleMembers,
    serverMembers?.length ?? 0,
  );

  const memberCount = serverMembers?.length ?? 0;
  const onlineMembers = serverMembers?.filter((member) => member.online) ?? [];
  const onlineCount = onlineMembers.length;
  const onlinePercent =
    memberCount === 0 ? 0 : Math.round((onlineCount / memberCount) * 100);
  const playingCount =
    serverMembers?.filter((member) => member.game).length ?? 0;
  const topGames = Object.entries(
    Object.groupBy(
      serverMembers?.filter((member) => member.game) ?? [],
      (member) => member.game!,
    ),
  )
    .map(([game, players]) => ({ game, count: players?.length ?? 0 }))
    .toSorted((a, b) => b.count - a.count)
    .slice(0, MAX_TOP_GAMES);
  const stackedMembers = (
    onlineMembers.length > 0 ? onlineMembers : (serverMembers ?? [])
  ).slice(0, MAX_STACKED_AVATARS);

  const { data: wishlistResponse } = useWishlist();
  const { data: musicResponse } = useMusicQueue();
  const { data: watchResponse } = useWatchQueue();
  useWatchLive();
  const wishlistCount = wishlistResponse?.data?.server.length;
  const music = musicResponse?.data?.server;
  const watch = watchResponse?.data?.server;

  const details: Record<
    string,
    { description: string; status: string | null; isActive: boolean }
  > = {
    "/wishlist": {
      description: "Spiele sammeln und Preise vergleichen",
      isActive: false,
      status:
        wishlistCount === undefined
          ? null
          : `${wishlistCount} ${wishlistCount === 1 ? "Spiel" : "Spiele"} gesammelt`,
    },
    "/bonsai-fm": {
      description: "Jam starten und Musik hören",
      isActive: !!music?.current && !music.paused,
      status: playbackStatus(music, "Gerade ist es still"),
    },
    "/bonsai-watch": {
      description: "YouTube Videos zusammen schauen",
      isActive: !!watch?.current && !watch.paused,
      status: playbackStatus(watch, "Gerade läuft nichts"),
    },
  };
  const pages = SECTIONS.filter(({ href }) => href in details).map(
    (section) => ({ ...section, ...details[section.href] }),
  );

  const pageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "#heading",
          { y: 0 },
          {
            y: -8,
            duration: 2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          },
        );
      });
      return () => media.revert();
    },
    { scope: pageRef },
  );

  return (
    <div ref={pageRef} className="flex flex-col gap-10 md:gap-12">
      <section className="flex flex-col gap-4">
        <div
          className={cn(
            SURFACE,
            "relative isolate flex min-h-36 items-center overflow-hidden p-6 sm:min-h-52 sm:p-10",
          )}
        >
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_90%_at_85%_70%,--theme(--color-bonsai-leaf/18%),transparent)]"
          />
          <h1 className="w-3/5 max-w-md">
            <Image
              loading="eager"
              className="h-auto w-full"
              src={bonsaiBotTitle}
              alt="Bonsai Bot"
              width={448}
            />
          </h1>
          <div
            id="heading"
            aria-hidden
            className="absolute right-3 bottom-3 sm:right-10 sm:bottom-5 lg:right-24"
          >
            <BonsaiLogo className="size-26 -rotate-12 sm:size-40" />
          </div>
        </div>

        {(music?.current || watch?.current) && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <NowPlaying href="/bonsai-fm" className="sm:flex-1" />
            <NowWatching href="/bonsai-watch" className="sm:flex-1" />
          </div>
        )}
      </section>

      <section
        aria-labelledby="community-heading"
        className="flex flex-col gap-4"
      >
        <SectionHeading id="community-heading" title="Wer ist gerade da?" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <dl className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-1 lg:grid-rows-3">
            <StatCard
              label="Mitglieder"
              value={memberCount}
              Icon={Users}
              isLoading={isDiscordServerMembersLoading}
            >
              <AvatarGroup>
                {stackedMembers.map((member) => (
                  <Avatar key={member.id}>
                    <AvatarImage src={member.avatarUrl} alt={member.name} />
                    <AvatarFallback>
                      {[...member.name][0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {memberCount > stackedMembers.length && (
                  <AvatarGroupCount>
                    +{memberCount - stackedMembers.length}
                  </AvatarGroupCount>
                )}
              </AvatarGroup>
            </StatCard>
            <StatCard
              label="Online"
              value={onlineCount}
              Icon={Wifi}
              isLoading={isDiscordServerMembersLoading}
              highlight
            >
              <div className="flex w-28 flex-col items-end gap-1.5">
                <span className="text-footnote font-medium text-label-secondary tabular-nums">
                  {onlinePercent} %
                </span>
                <div
                  role="progressbar"
                  aria-label="Anteil online"
                  aria-valuenow={onlinePercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1 w-full overflow-hidden rounded-full bg-fill"
                >
                  <div
                    className="h-full rounded-full bg-tint transition-[width] duration-700 motion-reduce:transition-none"
                    style={{ width: `${onlinePercent}%` }}
                  />
                </div>
              </div>
            </StatCard>
            <StatCard
              label="Im Spiel"
              value={playingCount}
              Icon={Gamepad2}
              isLoading={isDiscordServerMembersLoading}
            >
              {topGames.length > 0 && (
                <ul className="flex min-w-0 flex-col items-end gap-1">
                  {topGames.map(({ game, count }) => (
                    <li
                      key={game}
                      className={cn(
                        CAPSULE,
                        "min-h-6 max-w-full pr-1 text-caption-1",
                      )}
                    >
                      <span className="truncate">{game}</span>
                      <span className="rounded-full bg-fill-secondary px-1.5 font-semibold text-label tabular-nums">
                        {count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </StatCard>
          </dl>

          <div
            className={cn(
              SURFACE,
              "flex min-w-0 flex-col overflow-hidden lg:h-0 lg:min-h-full",
            )}
          >
            <div className="flex min-h-13 items-center justify-between gap-4 px-4 pt-2">
              <h3 className="text-headline font-semibold">Mitglieder</h3>
              <Ghost
                name="discord-server-member-count"
                isLoading={isDiscordServerMembersLoading}
              >
                <span className={cn(CAPSULE, "tabular-nums")}>
                  <LiveDot />
                  {onlineCount} von {memberCount} online
                </span>
              </Ghost>
            </div>
            <div
              ref={memberListRef}
              className="grid min-h-0 w-full flex-1 auto-rows-min grid-cols-1 gap-x-6 overflow-y-auto overscroll-contain px-4 pb-1 sm:grid-cols-2"
            >
              <Ghost
                name="discord-server-members"
                isLoading={isDiscordServerMembersLoading}
                count={
                  isDesktop ? MAX_VISIBLE_MEMBERS_DESKTOP : maxVisibleMembers
                }
              >
                {serverMembers?.map((member) => (
                  <MemberCard member={member} key={member.id} />
                ))}
              </Ghost>
            </div>
          </div>
        </div>
      </section>

      <nav aria-labelledby="pages-heading" className="flex flex-col gap-4">
        <SectionHeading id="pages-heading" title="Alles an einem Ort" />
        <ul className={cn(SURFACE, "flex flex-col overflow-hidden")}>
          {pages.map((page) => (
            <SectionRow key={page.href} {...page} />
          ))}
        </ul>
      </nav>
    </div>
  );
}
