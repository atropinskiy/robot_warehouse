import type { ReactNode } from "react";
import { AlertCircle, Cpu, MemoryStick, RefreshCw, Users } from "lucide-react";
import type { ServerMetrics } from "@/entities/server-metric";
import { cn } from "@/shared/lib/utils";
import { Badge, Button, Card, Text } from "@/shared/ui";

export interface ServerHealthViewProps {
  metrics?: ServerMetrics;
  isLoading?: boolean;
  isError?: boolean;
  isFetching?: boolean;
  onRetry?: () => void;
}

type LoadStatus = {
  label: string;
  badgeVariant: "success" | "warning" | "destructive";
  barClassName: string;
};

function getLoadStatus(percent: number): LoadStatus {
  if (percent >= 90) {
    return {
      label: "Критично",
      badgeVariant: "destructive",
      barClassName: "bg-destructive",
    };
  }

  if (percent >= 70) {
    return {
      label: "Повышена",
      badgeVariant: "warning",
      barClassName: "bg-warning",
    };
  }

  return {
    label: "Норма",
    badgeVariant: "success",
    barClassName: "bg-success",
  };
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatUpdatedTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "Только что";
  }

  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface ResourceMetricCardProps {
  label: string;
  percent: number;
  icon: ReactNode;
  subtitle?: string;
}

function ResourceMetricCard({
  label,
  percent,
  icon,
  subtitle,
}: ResourceMetricCardProps) {
  const clamped = clampPercent(percent);
  const status = getLoadStatus(clamped);

  return (
    <Card className="gap-0 rounded-[14px] px-4.5 py-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          {icon}
          <Text tone="muted" className="text-[13px] font-medium">
            {label}
          </Text>
        </div>
        <Badge variant={status.badgeVariant}>{status.label}</Badge>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <Text className="font-mono text-2xl leading-[1.2] font-medium tabular-nums">
          {clamped}%
        </Text>
        {subtitle && (
          <Text
            variant="caption"
            tone="muted"
            className="font-mono tabular-nums"
          >
            {subtitle}
          </Text>
        )}
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            status.barClassName,
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </Card>
  );
}

function ServerHealthSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Загрузка метрик сервера"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
    >
      {[0, 1, 2].map((index) => (
        <Card
          key={index}
          className="animate-pulse gap-0 rounded-[14px] px-4.5 py-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="h-5 w-14 rounded-full bg-muted" />
          </div>
          <div className="mt-3 h-7 w-16 rounded bg-muted" />
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-muted" />
        </Card>
      ))}
    </div>
  );
}

export function ServerHealthView({
  metrics,
  isLoading = false,
  isError = false,
  isFetching = false,
  onRetry,
}: ServerHealthViewProps) {
  if (isLoading && !metrics) {
    return <ServerHealthSkeleton />;
  }

  if (!metrics) {
    return (
      <Card className="flex-row items-center justify-between gap-4 rounded-[14px] px-4.5 py-4">
        <div className="flex items-center gap-3">
          <AlertCircle
            className="size-5 shrink-0 text-destructive"
            aria-hidden
          />
          <div>
            <Text className="font-medium">
              Не удалось загрузить метрики сервера
            </Text>
            <Text variant="caption" tone="muted">
              Проверьте доступность сервиса мониторинга и повторите попытку.
            </Text>
          </div>
        </div>
        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={isFetching}
          >
            <RefreshCw
              className={cn("size-3.5", isFetching && "animate-spin")}
              aria-hidden
            />
            Повторить
          </Button>
        )}
      </Card>
    );
  }

  const memorySubtitle =
    metrics.memoryUsedGb !== undefined && metrics.memoryTotalGb !== undefined
      ? `${metrics.memoryUsedGb.toFixed(1)} / ${metrics.memoryTotalGb} ГБ`
      : undefined;

  return (
    <div className="flex flex-col gap-3">
      {isError && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2 text-xs text-warning"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden />
            <span>
              Не удалось обновить метрики — показаны последние известные данные.
            </span>
          </div>
          {onRetry && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onRetry}
              disabled={isFetching}
              className="text-warning hover:bg-warning/15 hover:text-warning"
            >
              <RefreshCw
                className={cn("size-3", isFetching && "animate-spin")}
                aria-hidden
              />
              Повторить
            </Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <ResourceMetricCard
          label="Загрузка CPU"
          percent={metrics.cpuUsagePercent}
          icon={<Cpu className="size-4" aria-hidden />}
        />

        <ResourceMetricCard
          label="Память (RAM)"
          percent={metrics.memoryUsagePercent}
          icon={<MemoryStick className="size-4" aria-hidden />}
          subtitle={memorySubtitle}
        />

        <Card className="gap-0 rounded-[14px] px-4.5 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4" aria-hidden />
              <Text tone="muted" className="text-[13px] font-medium">
                Активные пользователи
              </Text>
            </div>
            <Badge variant="info">Онлайн</Badge>
          </div>

          <Text className="mt-2 font-mono text-2xl leading-[1.2] font-medium tabular-nums">
            {metrics.activeUsers}
          </Text>

          <Text variant="caption" tone="muted" className="mt-2.5">
            Обновлено в {formatUpdatedTime(metrics.updatedAt)}
          </Text>
        </Card>
      </div>
    </div>
  );
}
