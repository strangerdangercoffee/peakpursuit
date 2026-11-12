"use client";

import { createContext, useContext } from "react";

export interface Toast {
  text: string;
  tone: "ok" | "warn" | "error";
  at: number;
}

export interface Portal {
  /** True when WhatsApp credentials are configured (otherwise messages are only logged). */
  live: boolean;
  /** Increments after any change; panels refetch when it moves. */
  version: number;
  changed: () => void;
  toast: (text: string, tone?: Toast["tone"]) => void;
  openDeparture: (id: number | null) => void;
}

export const PortalContext = createContext<Portal | null>(null);

export function usePortal(): Portal {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal outside PortalContext");
  return ctx;
}
