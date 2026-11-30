import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { Button } from "./button";

interface FeedbackPanelProps {
  title: string;
  description: string;
  heading?: "h2" | "h3";
  role?: "alert";
  className?: string;
  children?: ReactNode;
}

// Показывает сообщение о пустой выборке или ошибке.
export function FeedbackPanel({
  title,
  description,
  heading: Heading = "h2",
  role,
  className,
  children,
}: FeedbackPanelProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border px-5 py-12 text-center",
        className,
      )}
      role={role}
    >
      <Heading className="mb-2 text-[16px] font-medium">{title}</Heading>
      <p className="mx-auto mb-4.5 max-w-[440px] text-[13px]/[1.7] text-muted-foreground">
        {description}
      </p>
      {children}
    </div>
  );
}

// Предлагает повторить запрос после ошибки.
export function RequestError({ onRetry }: { onRetry: () => void }) {
  return (
    <FeedbackPanel
      title="Не удалось загрузить данные"
      description="Попробуйте повторить запрос. Выбранные фильтры сохранены."
      role="alert"
    >
      <Button variant="outline" onClick={onRetry}>
        Попробовать снова
      </Button>
    </FeedbackPanel>
  );
}
