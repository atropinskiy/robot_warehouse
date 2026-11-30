"use client";

import { useState } from "react";
import { DownloadIcon } from "@/shared/icons";
import { Button } from "@/shared/ui";
import { downloadWorkbook } from "../lib/write-workbook";
import type { ReportSheet } from "../model/types";

interface Props {
  filename: string;
  loadSheets?: () => Promise<ReportSheet[]>;
}

// Запускает выгрузку отчёта и показывает ошибку скачивания.
export function ExportReportButton({ filename, loadSheets }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const loading = status === "loading";

  async function exportReport() {
    if (!loadSheets || loading) return;

    setStatus("loading");
    try {
      await downloadWorkbook(filename, await loadSheets());
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Button
        type="button"
        variant="outline"
        disabled={!loadSheets || loading}
        aria-busy={loading}
        onClick={exportReport}
      >
        <DownloadIcon aria-hidden="true" />
        {loading ? "Готовим Excel…" : "Экспорт в Excel"}
      </Button>
      {status === "error" && (
        <p role="alert" className="text-xs text-destructive">
          Не удалось скачать отчёт. Попробуйте ещё раз.
        </p>
      )}
    </div>
  );
}
