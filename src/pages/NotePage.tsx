import { Link, useParams } from "react-router"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../config.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { localeRu } from "../config.ts"
import { useQuery } from "@tanstack/react-query"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import { usePendingNoteChanges } from "../hooks/useNoteMutation.ts"

export default function NotePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthContext()
  const pendingChange = usePendingNoteChanges(user?.id).findLast((change) =>
    change.kind === "delete" ? change.id === id : change.kind === "edit" && change.note.id === id
  )

  const {
    isLoading,
    error,
    data: savedNote,
  } = useQuery<Note | null, Error>({
    queryKey: ["note", id],
    queryFn: ({ signal }) =>
      fetch(`${API_URL}/notes/${id}`, { signal })
        .then((res) => {
          if (!res.ok) {
            throw new Error(res.status === 404 ? "Note not found" : `Could not load note: ${res.status}`)
          }
          return res.json()
        })
        .then((data: NoteDTO) => mapNoteFromDTO(data)),
    staleTime: 5 * 60 * 1000,
  })
  const note = pendingChange?.kind === "edit" ? pendingChange.note : savedNote

  if (pendingChange?.kind === "delete") {
    return (
      <p className="text-center" role="status">
        Deleting note...
      </p>
    )
  }

  if (isLoading && !note) {
    return <div className={"flex h-full w-full items-center justify-center text-[2vh] text-[#666]"}>Loading...</div>
  }

  if (error && !note) {
    return (
      <main className={"flex h-full w-full flex-col items-center justify-center text-[2vh]"}>
        <div className={"text-red-500"}>{error.message}</div>
        <div className={"text-[#111]"}>
          <Link to="/notes">Back to notes</Link>
        </div>
      </main>
    )
  }

  if (!note) {
    return (
      <main className={"flex h-full w-full items-center justify-center text-[2vh] text-[#666]"}>Note not found</main>
    )
  }

  return (
    <main className="mx-auto max-w-150 px-5 pt-0 pb-7.5">
      {pendingChange?.kind === "edit" && (
        <p className="mb-2 text-[12px] text-[#666]" role="status">
          Saving...
        </p>
      )}
      <article
        className={`mb-3 rounded-[7px] border p-4.5 wrap-anywhere ${note.hidden ? "border-[#d2d2d2] bg-[#f2f2f2] text-[#666]" : "border-[#e1e1e1] bg-white"}`}
      >
        <div className="mb-1.5 flex items-baseline justify-between gap-4">
          <h1 className="m-0 text-[17px] font-bold">{note.title}</h1>
          <span
            className={`m-0 text-[12px] ${note.hidden ? "rounded-sm bg-[#e2e2e2] px-2 py-0.5 text-[#555]" : "text-[#777]"}`}
          >
            {note.hidden ? "Hidden" : "Visible"}
          </span>
        </div>

        <p className="mt-0 mr-0 mb-2.5 ml-0 text-[12px] text-[#777]">{note.createdAt.toLocaleString(localeRu)}</p>

        <p className="mt-0 mr-0 mb-4 ml-0 whitespace-pre-wrap">{note.content}</p>

        <div className="flex flex-wrap gap-1.5">
          {note.tags.map((tag) => (
            <span
              className={`rounded-[14px] px-2.25 py-px text-[12px] text-[#666] ${note.hidden ? "bg-[#e5e5e5]" : "bg-[#f2f2f2]"}`}
              key={tag}
            >
              {tag}
            </span>
          ))}
        </div>
      </article>

      <div className="flex flex-wrap gap-2.5">
        <Link
          className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline hover:bg-[#111]"
          to="/notes"
        >
          Return
        </Link>
        {!pendingChange && (
          <Link
            className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline hover:bg-[#111]"
            to={`/notes/${note.id}/edit`}
          >
            Edit
          </Link>
        )}
      </div>
    </main>
  )
}
