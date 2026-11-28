import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ListPlus, X } from "lucide-react";
import { useRef, useState } from "react";

import {
  FormDialogFooter,
  FormDialogHeader,
  IconField,
} from "@/components/form-dialog";
import {
  InstantGamingLogo,
  PlayStationLogo,
  SteamLogo,
} from "@/components/shop-logos";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { wishlistQueryKey } from "@/hooks/use-wishlist";
import { apiClient } from "@/lib/api-client";

import LoadingSpinner from "./loading-spinner";
import { toast } from "./ui/toast";

const CROSSPLAY_OPTIONS = [
  {
    value: "yes",
    label: (
      <>
        <Check aria-hidden />
        Ja
      </>
    ),
  },
  {
    value: "no",
    label: (
      <>
        <X aria-hidden />
        Nein
      </>
    ),
  },
];

export function WishlistItemDialog() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [steamLink, setSteamLink] = useState("");
  const [instantGamingLink, setInstantGamingLink] = useState("");
  const [playstationLink, setPlaystationLink] = useState("");
  const [crossplayAvailable, setCrossplayAvailable] = useState(false);
  const [noLinkProvidedError, setNoLinkProvidedError] = useState(false);

  const { mutateAsync: addWishlistItem, isPending: isAddingWishlistItem } =
    useMutation({
      mutationFn: async (input: {
        steamLink: string;
        instantGamingLink: string;
        playstationLink: string;
        crossplayAvailable: boolean;
      }) => {
        return apiClient.api.wishlist.post(input);
      },
    });

  async function handleSubmit() {
    if (
      steamLink === "" &&
      instantGamingLink === "" &&
      playstationLink === ""
    ) {
      setNoLinkProvidedError(true);
      return;
    } else {
      setNoLinkProvidedError(false);
    }

    const { error: addWishlistItemError } = await addWishlistItem({
      steamLink,
      instantGamingLink,
      playstationLink,
      crossplayAvailable,
    });

    setIsOpen(false);

    if (addWishlistItemError) {
      toast.add({
        title:
          addWishlistItemError.status + " Fehler beim Hinzufügen des Spiels",
        description: addWishlistItemError.value.message,
      });
      return;
    }

    queryClient.invalidateQueries({ queryKey: wishlistQueryKey });
    setSteamLink("");
    setInstantGamingLink("");
    setPlaystationLink("");
    setCrossplayAvailable(false);

    toast.add({
      title: "Spiel erfolgreich hinzugefügt",
      description: "Das Spiel wurde auf die Wunschliste gesetzt.",
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button className="w-full shrink-0 sm:w-auto" type="button">
            <ListPlus />
            Spiel hinzufügen
          </Button>
        }
      />
      <DialogContent initialFocus={firstFieldRef}>
        <form
          className="grid gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <FormDialogHeader title="Spiel hinzufügen">
            Gib am besten die Links aller drei Stores an, dann vergleicht Bonsai
            die Preise und findet das{" "}
            <strong className="font-semibold text-label">
              günstigste Angebot
            </strong>
            .
          </FormDialogHeader>
          <div className="flex flex-col gap-4">
            <IconField
              id="steam-link"
              ref={firstFieldRef}
              label="Steam"
              Icon={SteamLogo}
              href="https://store.steampowered.com/"
              hrefLabel="Store"
              aria-invalid={noLinkProvidedError}
              name="steam-link"
              value={steamLink}
              onChange={(e) => setSteamLink(e.target.value)}
              placeholder="https://store.steampowered.com/app/123456/example-game/"
            />
            <IconField
              id="instant-gaming-link"
              label="Instant Gaming"
              Icon={InstantGamingLogo}
              href="https://www.instant-gaming.com/"
              hrefLabel="Store"
              aria-invalid={noLinkProvidedError}
              name="instant-gaming-link"
              value={instantGamingLink}
              onChange={(e) => setInstantGamingLink(e.target.value)}
              placeholder="https://www.instant-gaming.com/de/1234-buy-example-game-steam-key-global/"
            />
            <IconField
              id="playstation-link"
              label="PlayStation Store"
              Icon={PlayStationLogo}
              href="https://store.playstation.com/de-de/pages/latest"
              hrefLabel="Store"
              aria-invalid={noLinkProvidedError}
              name="playstation-link"
              value={playstationLink}
              onChange={(e) => setPlaystationLink(e.target.value)}
              placeholder="https://store.playstation.com/de-de/concept/12345678"
            />
            <div className="flex flex-col gap-2">
              <Label id="crossplay-label" className="px-1">
                Crossplay
                <span className="font-normal text-label-tertiary">
                  PlayStation 5 und PC
                </span>
              </Label>
              <SegmentedControl
                aria-labelledby="crossplay-label"
                options={CROSSPLAY_OPTIONS}
                value={crossplayAvailable ? "yes" : "no"}
                onValueChange={(value) =>
                  setCrossplayAvailable(value === "yes")
                }
              />
            </div>
          </div>
          <FormDialogFooter>
            <DialogClose
              render={
                <Button variant="secondary" type="button">
                  Abbrechen
                </Button>
              }
            />
            <Button type="submit" disabled={isAddingWishlistItem}>
              {isAddingWishlistItem ? (
                <LoadingSpinner message="Wird hinzugefügt..." />
              ) : (
                <>
                  <ListPlus />
                  Auf die Wunschliste
                </>
              )}
            </Button>
          </FormDialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
