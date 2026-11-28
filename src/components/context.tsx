"use client";
import { createContext, useContext } from "react";
import type { CompanionState, View } from "@/lib/model";
export type ModalName =
  | "profile"
  | "journey"
  | "permit"
  | "train"
  | "activity"
  | "notifications"
  | "help"
  | null;
export interface CompanionContextValue {
  state: CompanionState;
  now: Date;
  update: (fn: (s: CompanionState) => CompanionState) => void;
  go: (view: View, tab?: string) => void;
  view: View;
  tab: string;
  open: (modal: ModalName, date?: string) => void;
  modal: ModalName;
  modalDate: string;
  toast: (message: string) => void;
  sync: string;
}
export const CompanionContext = createContext<CompanionContextValue | null>(
  null,
);
export function useCompanion() {
  const c = useContext(CompanionContext);
  if (!c) throw new Error("Companion workspace is missing");
  return c;
}
