import { useId } from "react";
import { failureLabels, type FailureReason } from "@/entities/task";
import { CopyButton } from "@/features/copy-to-clipboard";
import { ChevronRightIcon, ArrowRightIcon } from "@/shared/icons";
import { formatNumber } from "@/shared/lib/format";

const description = "mt-1.75 text-[12px]/[1.6] text-muted-foreground";

interface Props {
  total: number;
  failures: { reason: FailureReason; count: number }[];
  className?: string;
  onSelectReason: (reason: FailureReason | null) => void;
  getCopyText: () => string;
}

// Показывает причины ошибок и передаёт выбранную причину странице.
export function ErrorReasons({
  total,
  failures,
  className,
  onSelectReason,
  getCopyText,
}: Props) {
  const titleId = useId();

  return (
    <section className={className} aria-labelledby={titleId}>
      <h2
        id={titleId}
        className="text-[18px]/[1.4] font-semibold tracking-[-0.025em] max-[700px]:text-[17px]"
      >
        Причины ошибок
      </h2>
      <p className={description}>{formatNumber(total)} за выбранный период</p>
      {failures.length ? (
        <>
          <ul className="mt-5 mb-2.5 divide-y divide-border">
            {failures.map(({ reason, count }) => (
              <li key={reason}>
                <button
                  className="flex min-h-14.5 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-[13px] text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  onClick={() => onSelectReason(reason)}
                >
                  <span>{failureLabels[reason]}</span>
                  <span className="inline-flex items-center gap-4 font-mono tabular-nums">
                    {formatNumber(count)}
                    <ChevronRightIcon size={14} aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            className="inline-flex cursor-pointer items-center gap-2 py-1 text-[12px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            onClick={() => onSelectReason(null)}
          >
            Все задания с ошибками{" "}
            <ArrowRightIcon size={14} aria-hidden="true" />
          </button>
          <CopyButton
            label="Скопировать причины ошибок"
            getText={getCopyText}
          />
        </>
      ) : (
        <p className={description}>Задания выполнялись без ошибок.</p>
      )}
    </section>
  );
}
