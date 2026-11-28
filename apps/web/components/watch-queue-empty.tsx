import { ListVideo } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function WatchQueueEmpty() {
  return (
    <Empty className="py-10">
      <EmptyHeader className="max-w-md">
        <EmptyMedia variant="icon">
          <ListVideo aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Die Warteschlange ist leer</EmptyTitle>
        <EmptyDescription className="text-pretty">
          Sobald jemand ein Video hinzufügt, taucht es hier auf.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
