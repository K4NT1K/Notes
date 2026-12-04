import { create } from "zustand"

export interface Toast {
  id: number
  message: string
  tone: "info" | "success" | "error"
}

interface ToastState {
  toasts: Toast[]
  showToast: (message: string, tone?: Toast["tone"]) => void
  dismissToast: (id: number) => void
}

let lastToastId = 0

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  showToast: (message, tone = "info") => {
    const toast = { id: ++lastToastId, message, tone }
    set(({ toasts }) => ({ toasts: [...toasts, toast] }))
  },
  dismissToast: (id) => set(({ toasts }) => ({ toasts: toasts.filter((toast) => toast.id !== id) })),
}))
