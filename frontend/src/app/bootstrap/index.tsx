"use client";

import { useEffect, type ReactNode } from "react";
import { useSessionStore } from "@/entities/session";
import QueryProvider from "../api/query-provider";

// Инициализирует сессию (GET /auth/me) на старте приложения.
// Не блокирует рендер: защищённые layout'ы сами показывают загрузку.
function SessionProvider({ children }: { children: ReactNode }) {
  const init = useSessionStore((s) => s.init);

  useEffect(() => {
    void init();
  }, [init]);

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <SessionProvider>{children}</SessionProvider>
    </QueryProvider>
  );
}
