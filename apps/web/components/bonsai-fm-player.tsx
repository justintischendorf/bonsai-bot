import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ghost } from "ghostlyjs";
import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { musicQueueQueryKey, useMusicQueue } from "@/hooks/use-music-queue";
import { apiClient } from "@/lib/api-client";
import { PLACEHOLDER } from "@/lib/styles";
import { cn } from "@/lib/utils";

import LoadingSpinner from "./loading-spinner";
import { formatDuration } from "./music-queue";
import SongCover from "./song-cover";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { toast } from "./ui/toast";

export default function BonsaiFMPlayer({ className }: { className?: string }) {
  const queryClient = useQueryClient();
  const {
    data: musicResponse,
    dataUpdatedAt,
    isLoading: isMusicQueueLoading,
  } = useMusicQueue();
  const playback = musicResponse?.data?.server;
  const song = playback?.current ?? null;
  const isConnected = playback?.connected ?? false;
  const isPlaying = Boolean(song) && !playback?.paused;

  const lastFailure = playback?.lastFailure;
  const seenFailureAt = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    if (playback === undefined) return;
    const failureAt = lastFailure?.at ?? null;
    if (
      seenFailureAt.current !== undefined &&
      failureAt !== null &&
      failureAt !== seenFailureAt.current
    ) {
      toast.add({
        title: "Song konnte nicht abgespielt werden",
        description: `„${lastFailure?.title}“ wurde übersprungen.`,
      });
    }
    seenFailureAt.current = failureAt;
  }, [playback, lastFailure]);

  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const sinceUpdate = isPlaying
    ? Math.max(0, Math.floor((now - dataUpdatedAt) / 1000))
    : 0;
  const elapsed = song
    ? Math.min((playback?.position ?? 0) + sinceUpdate, song.duration)
    : 0;

  const { mutateAsync: togglePlayback, isPending: isTogglingPlayback } =
    useMutation({
      mutationFn: async (shouldPlay: boolean) => {
        return shouldPlay
          ? apiClient.api.music.play.post()
          : apiClient.api.music.stop.post();
      },
    });

  const { mutateAsync: skipSong, isPending: isSkippingSong } = useMutation({
    mutationFn: async () => apiClient.api.music.skip.post(),
  });

  async function handleTogglePlayback() {
    const shouldPlay = !isPlaying;
    const { error } = await togglePlayback(shouldPlay);

    if (error) {
      toast.add({
        title: shouldPlay
          ? "Fehler beim Abspielen der Musik"
          : "Fehler beim Pausieren der Musik",
        description: (error.value as { message: string }).message,
      });
    }
    await queryClient.invalidateQueries({ queryKey: musicQueueQueryKey });
  }

  async function handleSkipSong() {
    const { error } = await skipSong();

    if (error) {
      toast.add({
        title: "Fehler beim Überspringen des Songs",
        description: (error.value as { message: string }).message,
      });
    }
    await queryClient.invalidateQueries({ queryKey: musicQueueQueryKey });
  }

  function getStatusText() {
    if (!song) return isConnected ? "Bereit" : "Keine Jam aktiv";
    return isPlaying ? "Läuft gerade" : "Pausiert";
  }

  return (
    <Ghost name="bonsai-fm-player" isLoading={isMusicQueueLoading}>
      <section
        className={cn(
          "flex w-full min-w-0 flex-col items-center gap-6",
          className,
        )}
      >
        <SongCover
          artworkUrl={song?.artworkUrl}
          label={song ? `Cover von ${song.title}` : "Kein Song aktiv"}
          sizes="(min-width: 1024px) 288px, 240px"
          loading="eager"
          className={cn(
            PLACEHOLDER,
            "aspect-square w-full max-w-60 rounded-2xl shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] lg:max-w-72",
          )}
          iconClassName="size-14"
        />
        <div className="flex w-full min-w-0 flex-col gap-5">
          <div className="min-w-0 text-center">
            <p className="text-footnote font-medium text-label-secondary">
              {getStatusText()}
            </p>
            <h2 className="truncate text-title-3 font-semibold">
              {song?.title ?? "Kein Song"}
            </h2>
            <p className="truncate text-subheadline text-label-secondary">
              {song?.artist ?? "Füge Songs zur Warteschlange hinzu"}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Progress
              aria-label="Songfortschritt"
              locale="de-DE"
              value={
                song && song.duration > 0 ? (elapsed / song.duration) * 100 : 0
              }
            />
            <div className="flex justify-between text-caption-1 font-medium text-label-secondary tabular-nums">
              <span>{formatDuration(elapsed)}</span>
              <span>{formatDuration(song?.duration ?? 0)}</span>
            </div>
          </div>
          <div className="flex items-center justify-center gap-4">
            <span aria-hidden className="size-12" />
            <Button
              size="icon-lg"
              type="button"
              aria-label={isPlaying ? "Pause" : "Abspielen"}
              title={isPlaying ? "Pause" : "Abspielen"}
              disabled={isTogglingPlayback || !isConnected}
              onClick={handleTogglePlayback}
            >
              {isTogglingPlayback ? (
                <LoadingSpinner />
              ) : isPlaying ? (
                <Pause className="fill-current" />
              ) : (
                <Play className="translate-x-px fill-current" />
              )}
            </Button>
            <Button
              className="size-12"
              variant="secondary"
              size="icon"
              type="button"
              aria-label="Überspringen"
              title="Überspringen"
              disabled={isSkippingSong || !song}
              onClick={handleSkipSong}
            >
              {isSkippingSong ? (
                <LoadingSpinner />
              ) : (
                <SkipForward className="size-5 fill-current" />
              )}
            </Button>
          </div>
        </div>
      </section>
    </Ghost>
  );
}
