import { useEffect } from "react"
import { type Toast, useToastStore } from "../stores/toast.state.ts"

const toastSymbols = { info: "ℹ", success: "✓", error: "!" }

function ToastItem({ id, message, tone }: Toast) {
  const dismissToast = useToastStore((state) => state.dismissToast)

  useEffect(() => {
    const timeout = window.setTimeout(() => dismissToast(id), 5000)
    return () => window.clearTimeout(timeout)
  }, [dismissToast, id])

  return (
    <div className="pointer-events-auto flex items-start gap-3 rounded-[7px] border border-line-strong bg-surface p-3 text-ink shadow-lg">
      <span
        aria-hidden="true"
        className={`grid size-6 shrink-0 place-items-center rounded-sm font-bold ${tone === "error" ? "bg-danger-soft text-danger" : "bg-surface-muted text-ink"}`}
      >
        {toastSymbols[tone]}
      </span>
      <p className="min-w-0 flex-1 pt-0.5 wrap-anywhere">{message}</p>
      <button
        type="button"
        aria-label="Dismiss notification"
        className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-sm text-lg leading-none text-muted hover:bg-surface-hover hover:text-ink"
        onClick={() => dismissToast(id)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

export default function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts)

  return (
    <div
      role="log"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  )
}
