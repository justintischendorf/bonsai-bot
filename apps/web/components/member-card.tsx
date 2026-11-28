import { type Member } from "@/hooks/use-discord-member-info";
import { cn } from "@/lib/utils";

import { MemberAvatar } from "./member-avatar";

const joinedFormat = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

// Zeile in der Mitgliederliste. Die Haarlinie trennt sie von der Zeile
// darüber, in zwei Spalten fehlt sie in der ersten Zeile beider Spalten.
export default function MemberCard({
  member,
  className,
}: {
  member: Member;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "flex w-full min-w-0 items-center gap-3 py-2.5 not-first:hairline-top sm:nth-2:before:hidden",
        className,
      )}
    >
      <MemberAvatar member={member} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="min-w-0 shrink truncate text-subheadline font-semibold">
            {member.name}
          </h4>
          <span
            className={cn(
              "max-w-1/2 shrink-0 truncate text-footnote font-medium",
              member.online ? "text-tint" : "text-label-secondary",
            )}
          >
            {member.game
              ? `Spielt ${member.game}`
              : member.online
                ? "Online"
                : "Offline"}
          </span>
        </div>
        <p className="truncate text-footnote text-label-secondary">
          @{member.username} · Dabei seit{" "}
          {joinedFormat.format(new Date(member.joinedAt))}
        </p>
      </div>
    </article>
  );
}
