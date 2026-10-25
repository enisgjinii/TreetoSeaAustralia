"use client";

import { create } from "zustand";

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export type CinemaState = "idle" | "playing" | "done";

interface UiState {
  enquiryOpen: boolean;
  snapshotOpen: boolean;
  snapshotImage: string | null;
  cinematic: CinemaState;
  mobileMenuOpen: boolean;
  sheetExpanded: boolean;
  toasts: Toast[];
  setEnquiryOpen: (open: boolean) => void;
  setSnapshotOpen: (open: boolean) => void;
  setCinematic: (state: CinemaState) => void;
  setSnapshotImage: (image: string | null) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setSheetExpanded: (expanded: boolean) => void;
  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
}

let toastCounter = 0;

export const useUiStore = create<UiState>((set) => ({
  enquiryOpen: false,
  snapshotOpen: false,
  snapshotImage: null,
  cinematic: "idle",
  mobileMenuOpen: false,
  sheetExpanded: false,
  toasts: [],
  setEnquiryOpen: (open) => set({ enquiryOpen: open }),
  setSnapshotOpen: (open) => set({ snapshotOpen: open }),
  setCinematic: (cinematic) => set({ cinematic }),
  setSnapshotImage: (image) => set({ snapshotImage: image }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setSheetExpanded: (expanded) => set({ sheetExpanded: expanded }),
  pushToast: (toast) => {
    toastCounter += 1;
    const id = `toast-${Date.now()}-${toastCounter}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { ...toast, id }] }));
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
