import { ListMusic } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function MusicQueueEmpty() {
  return (
    <Empty className="py-10">
      <EmptyHeader className="max-w-md">
        <EmptyMedia variant="icon">
          <ListMusic aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Die Warteschlange ist leer</EmptyTitle>
        <EmptyDescription className="text-pretty">
          Sobald sich jemand einen Song wünscht, taucht er hier auf.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
