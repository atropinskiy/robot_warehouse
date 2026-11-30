"use client";

import { useEffect, useState } from "react";
import { ConfirmIcon, CopyIcon } from "@/shared/icons";
import { Button } from "@/shared/ui";

interface Props {
  label: string;
  getText: () => string;
}

// Копирует переданный текст и показывает результат.
export function CopyButton({ label, getText }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const copied = status === "copied";
  const Icon = copied ? ConfirmIcon : CopyIcon;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setStatus("idle"), 2_500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyTable() {
    try {
      await navigator.clipboard.writeText(getText());
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mt-3 flex items-center justify-end gap-2">
      <span
        aria-live="polite"
        className={status === "error" ? "text-xs text-destructive" : "sr-only"}
      >
        {copied
          ? "Скопировано"
          : status === "error"
            ? "Не удалось скопировать"
            : ""}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={copied ? "text-success" : "text-muted-foreground"}
        title={copied ? "Скопировано" : label}
        aria-label={label}
        onClick={copyTable}
      >
        <Icon aria-hidden="true" />
      </Button>
    </div>
  );
}
