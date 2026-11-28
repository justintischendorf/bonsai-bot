import Link from "next/link";

import { useMusicQueue } from "@/hooks/use-music-queue";
import { SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

import SongCover from "./song-cover";

export default function NowPlaying({
  href,
  className,
}: {
  href?: string;
  className?: string;
}) {
  const { data: musicResponse } = useMusicQueue();
  const playback = musicResponse?.data?.server;
  const song = playback?.current;

  if (!song) return null;

  return (
    <article
      className={cn(
        SURFACE,
        "relative flex w-full min-w-0 items-center gap-3 p-3 pr-4 transition-colors",
        href &&
          "has-[a:hover]:bg-surface-raised has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-tint/40",
        className,
      )}
    >
      {href && (
        <Link
          href={href}
          aria-label="Zu Bonsai FM"
          className="absolute inset-0 rounded-3xl outline-none"
        />
      )}
      <SongCover
        artworkUrl={song.artworkUrl}
        label={`Cover von ${song.title}`}
        sizes="52px"
        className="size-13 rounded-lg bg-fill-tertiary"
        iconClassName="size-5 text-label-tertiary"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <p className="text-footnote font-medium text-tint">
          {playback.paused ? "Pausiert" : "Läuft gerade"}
        </p>
        <h2 className="truncate text-subheadline font-semibold">
          {song.title}
        </h2>
        <p className="truncate text-footnote text-label-secondary">
          {song.artist}
        </p>
      </div>
    </article>
  );
}
