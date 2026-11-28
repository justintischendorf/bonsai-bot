"use client";

import { Emphasis, PageHeader } from "@/components/decor";
import WatchPlayer from "@/components/watch-player";
import WatchQueue from "@/components/watch-queue";
import { WatchVideoForm } from "@/components/watch-video-form";
import { useWatchLive, useWatchQueue } from "@/hooks/use-watch-queue";
import { SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

export default function BonsaiWatchPage() {
  useWatchQueue();
  useWatchLive();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Bonsai Watch"
        actions={<WatchVideoForm className="w-full shrink-0 lg:w-md" />}
      >
        Hier kannst du zusammen mit anderen Bonsai Bot Nutzern{" "}
        <Emphasis>YouTube Videos</Emphasis> schauen. Füge ein Video über seinen
        Link hinzu. <Emphasis>Play</Emphasis>, <Emphasis>Pause</Emphasis> und{" "}
        <Emphasis>Überspringen</Emphasis> gelten für alle, die gerade zuschauen.
      </PageHeader>
      <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className={cn(SURFACE, "flex p-4 sm:p-6")}>
          <WatchPlayer className="w-full" />
        </div>
        <WatchQueue />
      </div>
    </div>
  );
}
