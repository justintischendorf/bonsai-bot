import Image from "next/image";
import Link from "next/link";

import { useWatchQueue } from "@/hooks/use-watch-queue";
import { SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

export default function NowWatching({
  href,
  className,
}: {
  href?: string;
  className?: string;
}) {
  const { data: watchResponse } = useWatchQueue();
  const playback = watchResponse?.data?.server;
  const video = playback?.current;

  if (!video) return null;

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
          aria-label="Zu Bonsai Watch"
          className="absolute inset-0 rounded-3xl outline-none"
        />
      )}
      <div
        role="img"
        aria-label={`Vorschaubild von ${video.title}`}
        className="relative aspect-video h-13 shrink-0 overflow-hidden rounded-lg bg-fill-tertiary"
      >
        <Image
          src={video.thumbnailUrl}
          alt=""
          fill
          sizes="92px"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <p className="text-footnote font-medium text-tint">
          {playback.paused ? "Pausiert" : "Wird gerade geschaut"}
        </p>
        <h2 className="truncate text-subheadline font-semibold">
          {video.title}
        </h2>
        <p className="truncate text-footnote text-label-secondary">
          {video.channel}
        </p>
      </div>
    </article>
  );
}
