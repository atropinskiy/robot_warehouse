import { create } from "zustand";
import { getMe, type UserEntity } from "@/shared/api";

export type SessionStatus =
  "idle" | "loading" | "authenticated" | "unauthenticated";

interface SessionState {
  user: UserEntity | null;
  status: SessionStatus;
  /** Инициализирует сессию при запуске приложения. */
  init: () => Promise<void>;
  setUser: (user: UserEntity) => void;
  clear: () => void;
}

const developmentUser: UserEntity | null =
  process.env.NODE_ENV === "development"
    ? {
        id: 0,
        name: "Разработчик",
        email: "developer@local.test",
        role: "OWNER",
        isActive: true,
        tokenVersion: 0,
        createdAt: "1970-01-01T00:00:00.000Z",
        updatedAt: "1970-01-01T00:00:00.000Z",
      }
    : null;

export const useSessionStore = create<SessionState>((set) => ({
  user: developmentUser,
  status: developmentUser ? "authenticated" : "idle",

  init: async () => {
    if (developmentUser) return;

    set({ status: "loading" });
    try {
      const user = await getMe();
      set({ user, status: "authenticated" });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },

  setUser: (user) => set({ user, status: "authenticated" }),

  clear: () => set({ user: null, status: "unauthenticated" }),
}));
