import { useEffect, useRef } from "react"
import { Link, useLocation, useParams } from "react-router"
import type { Note } from "../types.ts"
import { fetchNote } from "../api.ts"
import { useQuery } from "@tanstack/react-query"
import { useAuthStore } from "../stores/auth.state.ts"
import { useToastStore } from "../stores/toast.state.ts"
import { usePendingNoteChanges } from "../hooks/useNoteMutation.ts"

export default function NotePage() {
  const { id } = useParams<{ id: string }>()
  const { key: visitKey } = useLocation()
  const notifiedVisit = useRef<string | null>(null)
  const userId = useAuthStore((state) => state.user?.id)
  const pendingChange = usePendingNoteChanges(userId).findLast((change) =>
    change.kind === "delete" ? change.id === id : change.kind === "edit" && change.note.id === id
  )

  const {
    isLoading,
    isPending,
    error,
    data: savedNote,
  } = useQuery<Note | null, Error>({
    queryKey: ["note", id],
    queryFn: ({ signal }) => fetchNote(id, signal),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
  const note = pendingChange?.kind === "edit" ? pendingChange.note : savedNote
  const isDeleting = pendingChange?.kind === "delete"

  useEffect(() => {
    if (isPending || isDeleting || notifiedVisit.current === visitKey) return
    if (savedNote && savedNote.authorId !== userId) return

    notifiedVisit.current = visitKey
    const showToast = useToastStore.getState().showToast
    if (savedNote) {
      showToast(`Note “${savedNote.title}” opened.`)
    } else {
      showToast(error?.message ?? "Note not found.", "error")
    }
  }, [error, isDeleting, isPending, savedNote, userId, visitKey])

  if (isDeleting) {
    return (
      <p className="text-center" role="status">
        Deleting note...
      </p>
    )
  }

  if (isLoading && !note) {
    return <div className={"flex h-full w-full items-center justify-center text-[2vh] text-muted"}>Loading...</div>
  }

  if (error && !note) {
    return (
      <main className={"flex h-full w-full flex-col items-center justify-center text-[2vh]"}>
        <div className={"text-danger"}>{error.message}</div>
        <div className={"text-ink"}>
          <Link to="/notes">Back to notes</Link>
        </div>
      </main>
    )
  }

  if (!note) {
    return (
      <main className={"flex h-full w-full items-center justify-center text-[2vh] text-muted"}>Note not found</main>
    )
  }

  return (
    <main className="mx-auto max-w-150 px-5 pt-0 pb-7.5">
      {pendingChange?.kind === "edit" && (
        <p className="mb-2 text-[12px] text-muted" role="status">
          Saving...
        </p>
      )}
      <article
        className={`mb-3 rounded-[7px] border p-4.5 wrap-anywhere ${note.hidden ? "border-line-strong bg-surface-muted text-muted" : "border-line bg-surface"}`}
      >
        <div className="mb-1.5 flex items-baseline justify-between gap-4">
          <h1 className="m-0 text-[17px] font-bold">{note.title}</h1>
          <span
            className={`m-0 text-[12px] ${note.hidden ? "rounded-sm bg-surface-selected px-2 py-0.5 text-muted" : "text-muted"}`}
          >
            {note.hidden ? "Hidden" : "Visible"}
          </span>
        </div>

        <p className="mt-0 mr-0 mb-2.5 ml-0 text-[12px] text-muted">{note.createdAt.toLocaleString("ru-RU")}</p>

        <p className="mt-0 mr-0 mb-4 ml-0 whitespace-pre-wrap">{note.content}</p>

        <div className="flex flex-wrap gap-1.5">
          {note.tags.map((tag) => (
            <span
              className={`rounded-[14px] px-2.25 py-px text-[12px] text-muted ${note.hidden ? "bg-surface-selected" : "bg-surface-muted"}`}
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </article>

      <div className="flex flex-wrap gap-2.5">
        <Link
          className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline hover:bg-action-hover"
          to="/notes"
        >
          Return
        </Link>
        {!pendingChange && (
          <Link
            className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline hover:bg-action-hover"
            to={`/notes/${note.id}/edit`}
          >
            Edit
          </Link>
        )}
      </div>
    </main>
  )
}
