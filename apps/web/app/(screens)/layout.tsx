"use client";

import { Ghost, GhostlyProvider } from "ghostlyjs";
import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

import { BonsaiLogo } from "@/components/bonsai-logo";
import { BottomTabBar, TopTabs } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useDiscordServerInfo } from "@/hooks/use-discord-server-info";
import { authClient } from "@/lib/auth-client";

import data from "../../ghostly.json";

const currentYear = new Date().getFullYear();
const VERSION_CLASS = "text-footnote text-label-tertiary max-lg:hidden";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const {
    data: serverDiscordInfoResponse,
    isLoading: isDiscordServerInfoLoading,
  } = useDiscordServerInfo();

  async function signOut() {
    const { error } = await authClient.signOut();
    if (error) {
      toast.add({
        title: "Fehler beim Abmelden",
        description: error.message,
      });
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <GhostlyProvider data={data}>
      <header className="material sticky top-0 z-40 border-b border-separator pt-[env(safe-area-inset-top)]">
        <div className="mx-auto grid h-14 w-full max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 md:h-16 md:grid-cols-[auto_1fr_auto] lg:px-8">
          <Link
            href="/dashboard"
            className="-m-1.5 flex w-fit items-center gap-2.5 rounded-xl p-1.5 outline-none focus-visible:ring-4 focus-visible:ring-tint/40"
          >
            <BonsaiLogo className="size-8" />
            <span className="text-headline font-semibold md:max-lg:sr-only">
              Bonsai Bot
            </span>
          </Link>
          <TopTabs className="justify-self-center max-md:hidden" />
          <div className="flex min-w-0 items-center justify-end gap-3">
            <Ghost
              name="discord-server-info"
              isLoading={isDiscordServerInfoLoading}
            >
              <span className={VERSION_CLASS}>v1.8.0</span>
              <div className="flex h-8 min-w-0 items-center gap-2 rounded-full bg-fill-tertiary p-1 min-[400px]:pr-3 md:max-lg:pr-1">
                <Image
                  loading="eager"
                  src={serverDiscordInfoResponse?.data?.server.iconUrl || ""}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 shrink-0 rounded-full"
                />
                <span className="min-w-0 truncate text-footnote font-semibold max-[399px]:hidden md:max-lg:hidden">
                  {serverDiscordInfoResponse?.data?.server.name}
                </span>
              </div>
            </Ghost>
            <Button
              className="max-lg:w-8 max-lg:px-0 max-lg:pointer-coarse:w-11"
              variant="destructive"
              size="sm"
              type="button"
              aria-label="Abmelden"
              onClick={signOut}
            >
              <LogOut />
              <span className="max-lg:hidden">Abmelden</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-6 pb-[calc(env(safe-area-inset-bottom)+6rem)] sm:px-6 md:pt-10 md:pb-12 lg:px-8">
        {children}
        <footer className="mt-auto pt-16 text-center text-footnote text-label-tertiary">
          © {currentYear} Bonsai Bot. Alle Rechte vorbehalten.
        </footer>
      </main>
      <BottomTabBar className="md:hidden" />
    </GhostlyProvider>
  );
}
