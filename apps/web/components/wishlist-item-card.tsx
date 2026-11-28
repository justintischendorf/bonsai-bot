import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  CircleCheck,
  CircleX,
  ThumbsUp,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { wishlistQueryKey, type WishlistItem } from "@/hooks/use-wishlist";
import { apiClient } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { SURFACE } from "@/lib/styles";
import { cn } from "@/lib/utils";

import { ConfirmAlert } from "./confirm-alert";
import GameCover from "./game-cover";
import { InstantGamingLogo, PlayStationLogo, SteamLogo } from "./shop-logos";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { toast } from "./ui/toast";

const DESCRIPTION_PREVIEW_LENGTH = 120;
const MAX_VISIBLE_LIKES = 9;

export default function WishlistItemCard({
  item,
  imageLoading,
  className,
}: {
  item: WishlistItem;
  imageLoading?: "eager" | "lazy";
  className?: string;
}) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const currentUser = session?.user;
  const otherLikes = item.likes.filter(({ id }) => id !== currentUser?.id);
  const visibleLikes = otherLikes.slice(0, MAX_VISIBLE_LIKES);
  const [showRemoveWishlistConfirm, setShowRemoveWishlistConfirm] =
    React.useState(false);

  const shops = [
    {
      name: "Steam",
      Logo: SteamLogo,
      link: item.steamLink,
      price: item.steamPrice,
      isLinkBroken: item.steamLinkBroken,
    },
    {
      name: "Instant Gaming",
      Logo: InstantGamingLogo,
      link: item.instantGamingLink,
      price: item.instantGamingPrice,
      isLinkBroken: item.instantGamingLinkBroken,
    },
    {
      name: "PlayStation Store",
      Logo: PlayStationLogo,
      link: item.playstationLink,
      price: item.playstationPrice,
      isLinkBroken: item.playstationLinkBroken,
    },
  ];

  const { mutateAsync: removeWishlistItem } = useMutation({
    mutationFn: async (input: { id: number }) => {
      return apiClient.api.wishlist(input).delete();
    },
  });

  const { mutateAsync: setWishlistItemLike } = useMutation({
    mutationFn: async (input: { id: number; liked: boolean }) => {
      return apiClient.api
        .wishlist({ id: input.id })
        .like.patch({ liked: input.liked });
    },
  });

  async function handleToggleLike() {
    const liked = !item.likedByMe;
    const { error: setLikeError } = await setWishlistItemLike({
      id: item.id,
      liked,
    });

    if (setLikeError) {
      toast.add({
        title:
          setLikeError.status +
          (liked
            ? " Fehler beim Liken des Spiels"
            : " Fehler beim Entfernen des Likes"),
        description: setLikeError.value.message,
      });
      return;
    }

    queryClient.invalidateQueries({ queryKey: wishlistQueryKey });
  }

  async function handleRemoveWishlistItem(id: number) {
    const { error: removeWishlistItemError } = await removeWishlistItem({ id });

    if (removeWishlistItemError) {
      toast.add({
        title:
          removeWishlistItemError.status + " Fehler beim Entfernen des Spiels",
        description: removeWishlistItemError.value.message,
      });
      return;
    }

    queryClient.invalidateQueries({ queryKey: wishlistQueryKey });

    toast.add({
      title: `${item.name} erfolgreich entfernt`,
      description: "Das Spiel wurde von der Wunschliste entfernt.",
    });
  }

  const visibleShops = shops.filter(({ link }) => link);

  return (
    <article
      className={cn(SURFACE, "flex flex-col overflow-hidden", className)}
    >
      <GameCover
        imageUrl={item.imageUrl}
        label={`Titelbild von ${item.name}`}
        sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        loading={imageLoading}
        className="w-full"
        iconClassName="size-8"
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-headline font-semibold">
              {item.name}
            </h2>
            {item.releaseDate && (
              <p className="truncate text-footnote text-label-secondary">
                Release: {item.releaseDate}
              </p>
            )}
            <p className="truncate text-footnote text-label-secondary">
              Hinzugefügt von {item.createdBy}
            </p>
          </div>
          <div className="-mt-1 -mr-1.5 flex shrink-0 items-center">
            <HoverCard>
              <HoverCardTrigger
                delay={10}
                closeDelay={100}
                render={
                  <Button
                    size="sm"
                    variant={item.likedByMe ? "tinted" : "ghost"}
                    type="button"
                    aria-label={`${item.name} gefällt mir, ${item.likes?.length ?? 0} Likes`}
                    aria-pressed={item.likedByMe}
                    className="gap-1 px-2.5 tabular-nums"
                    onClick={(e) => {
                      e.preventDefault();
                      handleToggleLike();
                    }}
                  >
                    <ThumbsUp
                      className={cn(item.likedByMe && "fill-current")}
                    />
                    {item.likes?.length ?? 0}
                  </Button>
                }
              />
              <HoverCardContent
                align="end"
                className="flex w-60 flex-col gap-3"
              >
                <p className="flex items-center gap-2 text-subheadline font-semibold">
                  <ThumbsUp className="size-4 text-tint" aria-hidden />
                  Gefällt außerdem
                </p>
                {visibleLikes.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {visibleLikes.map((user) => (
                      <li
                        key={user.id}
                        className="flex max-w-full items-center gap-1.5 rounded-full bg-fill-tertiary py-0.5 pr-2.5 pl-0.5 text-footnote font-medium"
                      >
                        <Avatar size="sm" className="size-5">
                          <AvatarImage src={user.image ?? undefined} alt="" />
                          <AvatarFallback className="text-caption-2">
                            {[...user.name][0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{user.name}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-footnote text-label-secondary">
                    Bisher noch niemandem.
                  </p>
                )}
              </HoverCardContent>
            </HoverCard>

            <Button
              className="text-system-red hover:bg-system-red/10 hover:text-system-red"
              variant="ghost"
              size="icon-sm"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowRemoveWishlistConfirm(true);
              }}
              aria-label={`${item.name} von der Wunschliste entfernen`}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-footnote text-label-secondary">
          {item.crossplayAvailable ? (
            <CircleCheck className="size-4 text-system-green" aria-hidden />
          ) : (
            <CircleX className="size-4 text-label-tertiary" aria-hidden />
          )}
          {item.crossplayAvailable ? "Crossplay möglich" : "Kein Crossplay"}
        </p>
        {item.description.length > DESCRIPTION_PREVIEW_LENGTH ? (
          <div className="flex flex-col items-start gap-1">
            <p className="line-clamp-3 text-subheadline text-label-secondary">
              {item.description}
            </p>
            <Dialog>
              <DialogTrigger
                render={
                  <Button
                    className="-my-2 h-auto px-0 py-2"
                    variant="link"
                    size="xs"
                    type="button"
                    aria-label={`Mehr anzeigen: Beschreibung von ${item.name}`}
                  >
                    Mehr anzeigen
                  </Button>
                }
              />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{item.name}</DialogTitle>
                  <DialogDescription className="text-body">
                    {item.description}
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <p className="text-subheadline text-label-secondary empty:hidden">
            {item.description}
          </p>
        )}
        {visibleShops.length > 0 && (
          <ul className="mt-auto -mx-4 -mb-4 px-2 pt-1 pb-2">
            {visibleShops.map(({ name, Logo, link, price, isLinkBroken }) => (
              <li
                key={name}
                className="hairline-top [--hairline-inset-end:0.5rem] [--hairline-inset:0.5rem] has-[a:hover]:before:opacity-0 [li:has(a:hover)+&]:before:opacity-0"
              >
                <Link
                  href={link!}
                  className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 py-2 text-subheadline outline-none hover:bg-fill-quaternary focus-visible:bg-fill-quaternary active:bg-fill-tertiary"
                >
                  <Logo className="size-4 shrink-0 text-label-secondary" />
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  {price !== null && (
                    <span className="shrink-0 font-semibold tabular-nums">
                      {price} €
                    </span>
                  )}
                  <ChevronRight
                    className="size-4 shrink-0 text-label-tertiary"
                    aria-hidden
                  />
                </Link>
                {isLinkBroken && (
                  <p className="-mt-1 flex items-start gap-1.5 px-2 pb-2.5 text-footnote text-system-orange">
                    <TriangleAlert
                      className="mt-px size-3.5 shrink-0"
                      aria-hidden
                    />
                    Link konnte zuletzt nicht gelesen werden, der Preis ist
                    vielleicht veraltet.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmAlert
        message={`Möchtest du ${item.name} aus der Wunschliste entfernen?`}
        open={showRemoveWishlistConfirm}
        onOpenChange={setShowRemoveWishlistConfirm}
        onConfirm={() => handleRemoveWishlistItem(item.id)}
        title="Spiel entfernen?"
        confirmLabel="Entfernen"
      />
    </article>
  );
}
