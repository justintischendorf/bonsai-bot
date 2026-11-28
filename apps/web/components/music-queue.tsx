import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  type Modifier,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ghost } from "ghostlyjs";
import { GripVertical, X } from "lucide-react";
import { useState } from "react";

import { useLimitVisibleItems } from "@/hooks/use-limit-visible-items";
import {
  type MusicQueueResponse,
  musicQueueQueryKey,
  useMusicQueue,
} from "@/hooks/use-music-queue";
import { apiClient } from "@/lib/api-client";
import { QUEUE_ROW, QUEUE_ROW_CONTENT, SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

import { MusicQueueDialog } from "./music-queue-dialog";
import MusicQueueEmpty from "./music-queue-empty";
import SongCover from "./song-cover";
import { Button } from "./ui/button";
import { toast } from "./ui/toast";

const MAX_VISIBLE_SONGS = 6;

type QueuedSong = NonNullable<
  MusicQueueResponse["data"]
>["server"]["queue"][number];

const verticalOnly: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const dragInstructions = {
  draggable:
    "Mit der Leertaste aufnehmen, mit den Pfeiltasten verschieben und mit der Leertaste ablegen. Escape bricht ab.",
};

const dragAnnouncements: Announcements = {
  onDragStart: () => "Song aufgenommen.",
  onDragOver: ({ over }) =>
    over ? `Position ${over.data.current?.sortable.index + 1}.` : undefined,
  onDragEnd: ({ over }) =>
    over
      ? `Song auf Position ${over.data.current?.sortable.index + 1} abgelegt.`
      : "Song abgelegt.",
  onDragCancel: () => "Verschieben abgebrochen.",
};

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function SortableSong({
  song,
  index,
  isRemoveDisabled,
  onRemove,
}: {
  song: QueuedSong;
  index: number;
  isRemoveDisabled: boolean;
  onRemove: (id: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
  } = useSortable({
    id: song.id,
    attributes: { roleDescription: "sortierbar" },
  });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        QUEUE_ROW,
        isDragging && "z-10 bg-surface-raised shadow-xl",
      )}
    >
      <Button
        ref={setActivatorNodeRef}
        aria-label={`${song.title} verschieben`}
        className="-mr-1 cursor-grab touch-none self-center text-label-tertiary active:cursor-grabbing"
        variant="ghost"
        size="icon-sm"
        type="button"
        {...attributes}
        {...listeners}
      >
        <GripVertical />
      </Button>
      <SongCover
        artworkUrl={song.artworkUrl}
        label={`Cover von ${song.title}`}
        sizes="44px"
        className="size-11 self-center rounded-md bg-fill-tertiary"
        iconClassName="size-4 text-label-tertiary"
      />
      <div className={QUEUE_ROW_CONTENT}>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-subheadline font-semibold">
            <span className="mr-1.5 font-normal text-label-secondary tabular-nums">
              {index + 1}
            </span>
            {song.title}
          </h3>
          <p className="truncate text-footnote text-label-secondary">
            {song.artist} · Gewünscht von {song.requestedBy}
          </p>
        </div>
        <span className="shrink-0 text-footnote text-label-secondary tabular-nums">
          {formatDuration(song.duration)}
        </span>
        <Button
          aria-label={`${song.title} aus der Warteschlange entfernen`}
          variant="ghost"
          size="icon-sm"
          type="button"
          disabled={isRemoveDisabled}
          onClick={() => onRemove(song.id)}
        >
          <X />
        </Button>
      </div>
    </article>
  );
}

export default function MusicQueue() {
  const { data: musicQueueResponse, isLoading: isMusicQueueLoading } =
    useMusicQueue();
  const [songsWhileDragging, setSongsWhileDragging] = useState<
    QueuedSong[] | null
  >(null);
  const songs =
    songsWhileDragging ?? musicQueueResponse?.data?.server.queue ?? [];
  const listRef = useLimitVisibleItems(MAX_VISIBLE_SONGS, songs.length);
  const queryClient = useQueryClient();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const { mutate: removeSong, isPending: isRemovingSong } = useMutation({
    mutationFn: async (id: number) =>
      apiClient.api.music["remove-song"]({ id }).delete(),
    onSuccess: ({ error }) => {
      if (error) {
        toast.add({
          title: "Fehler beim Entfernen des Songs",
          description: (error.value as { message: string }).message,
        });
      }
      queryClient.invalidateQueries({ queryKey: musicQueueQueryKey });
    },
  });

  const { mutate: moveSong } = useMutation({
    mutationFn: async ({
      id,
      beforeId,
    }: {
      id: number;
      beforeId: number | null;
    }) => apiClient.api.music["move-song"]({ id }).post({ beforeId }),
    onSuccess: ({ error }) => {
      if (error) {
        toast.add({
          title: "Fehler beim Verschieben des Songs",
          description: (error.value as { message: string }).message,
        });
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: musicQueueQueryKey }),
  });

  function handleDragEnd({ active, over }: DragEndEvent) {
    setSongsWhileDragging(null);
    if (!over || active.id === over.id) return;

    const newIndex = songs.findIndex((song) => song.id === over.id);
    const reordered = arrayMove(
      songs,
      songs.findIndex((song) => song.id === active.id),
      newIndex,
    );

    void queryClient.cancelQueries({ queryKey: musicQueueQueryKey });
    queryClient.setQueryData<MusicQueueResponse>(musicQueueQueryKey, (old) =>
      old?.data
        ? {
            ...old,
            data: {
              ...old.data,
              server: { ...old.data.server, queue: reordered },
            },
          }
        : old,
    );
    moveSong({
      id: Number(active.id),
      beforeId: reordered[newIndex + 1]?.id ?? null,
    });
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex min-h-11 items-center justify-between gap-4 px-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h2 className="text-title-3 font-semibold">Warteschlange</h2>
          <Ghost name="music-queue-song-count" isLoading={isMusicQueueLoading}>
            <span className="text-subheadline text-label-secondary tabular-nums">
              {songs.length} {songs.length === 1 ? "Song" : "Songs"}
            </span>
          </Ghost>
        </div>
        <MusicQueueDialog />
      </div>
      {!isMusicQueueLoading && songs.length === 0 && (
        <div className={SURFACE}>
          <MusicQueueEmpty />
        </div>
      )}
      <DndContext
        id="music-queue"
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[verticalOnly]}
        accessibility={{
          announcements: dragAnnouncements,
          screenReaderInstructions: dragInstructions,
        }}
        onDragStart={() => setSongsWhileDragging(songs)}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setSongsWhileDragging(null)}
      >
        <SortableContext
          items={songs.map((song) => song.id)}
          strategy={verticalListSortingStrategy}
        >
          <div
            ref={listRef}
            className={cn(
              SURFACE,
              "flex flex-col overflow-y-auto overscroll-contain empty:hidden",
            )}
          >
            <Ghost name="music-queue" isLoading={isMusicQueueLoading} count>
              {songs.map((song, index) => (
                <SortableSong
                  key={song.id}
                  song={song}
                  index={index}
                  isRemoveDisabled={isRemovingSong}
                  onRemove={removeSong}
                />
              ))}
            </Ghost>
          </div>
        </SortableContext>
      </DndContext>
    </section>
  );
}
