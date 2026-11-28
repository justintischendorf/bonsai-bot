import Image from "next/image";

import bonsaiBotTitle from "@/assets/logos/bonsai-bot-title.svg";
import { BonsaiLogo } from "@/components/bonsai-logo";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-grouped px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-4">
          <BonsaiLogo className="size-24" />
          <Image
            loading="eager"
            className="h-auto w-64"
            src={bonsaiBotTitle}
            alt="Bonsai Bot"
            width={256}
          />
        </div>
        <LoginForm className="w-full" />
      </div>
    </main>
  );
}
