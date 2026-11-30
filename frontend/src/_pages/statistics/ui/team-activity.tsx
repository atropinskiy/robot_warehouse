import { CopyButton } from "@/features/copy-to-clipboard";
import { formatNumber } from "@/shared/lib/format";
import { clipboardTable } from "../lib/clipboard-table";
import { usersSheet } from "../lib/report-tables";
import type { StatisticsReport } from "../model/types";
import {
  sectionDescription,
  sectionSpacing,
  sectionTitle,
} from "./statistics-classes";

// Показывает лидеров по числу созданных заданий.
export function TeamActivity({ users }: { users: StatisticsReport["users"] }) {
  const visibleUsers = users.slice(0, 4);
  return (
    <section className={sectionSpacing} aria-labelledby="team-activity-title">
      <h2 id="team-activity-title" className={sectionTitle}>
        Активность пользователей
      </h2>
      <p className={sectionDescription}>По созданным заданиям</p>
      {users.length ? (
        <ol className="mt-6.5 grid grid-cols-4 gap-6.5 max-[1000px]:grid-cols-2 max-[1000px]:gap-y-6 max-[700px]:grid-cols-1 max-[700px]:gap-4.5">
          {visibleUsers.map((user, index) => (
            <li
              className="flex min-w-0 items-center gap-3 border-r border-border pr-6.5 last:border-r-0 last:pr-0 max-[1000px]:even:border-r-0 max-[700px]:border-r-0 max-[700px]:pr-0"
              key={user.name}
            >
              {index === 0 && (
                <span
                  className="grid size-7.5 shrink-0 place-items-center rounded-full bg-muted text-[11px] text-muted-foreground"
                  aria-hidden="true"
                >
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span
                className="overflow-hidden text-[13px] text-ellipsis"
                title={user.name}
              >
                {user.name}
              </span>
              <span className="ml-auto font-mono text-[13px]">
                {formatNumber(user.created)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className={sectionDescription}>
          За этот период задания не создавались.
        </p>
      )}
      {visibleUsers.length > 0 && (
        <CopyButton
          label="Скопировать активность пользователей"
          getText={() => clipboardTable(usersSheet(visibleUsers))}
        />
      )}
    </section>
  );
}
