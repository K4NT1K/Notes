import { Link, useParams } from "react-router"
import { useEffect, useState } from "react"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../config.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { useAuthContext } from "../hooks/useAuthContext.tsx"

export default function NotePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthContext()
  const userId = user?.id

  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setError(null)
    setNote(null)

    if (!id || !userId) {
      setError("Note or user is missing")
      return
    }

    fetch(`${API_URL}/notes/${id}`)
      .then((res) => {
        if (res.status === 404) {
          throw new Error("Note not found")
        }

        if (!res.ok) {
          throw new Error("Could not load note")
        }

        return res.json()
      })
      .then((data: NoteDTO) => {
        const loadedNote = mapNoteFromDTO(data)

        if (loadedNote.authorId !== userId) {
          throw new Error("You cannot view this note")
        }

        setNote(loadedNote)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load note")
      })
  }, [id, userId])

  if (error || !note) {
    return (
      <main>
        <p>{error || "Note not found"}</p>
        <Link to="/notes">Back to notes</Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-[600px] px-[20px] pt-0 pb-[30px]">
      <article className={`mb-[12px] rounded-[7px] border p-[18px] [overflow-wrap:anywhere] ${note.hidden ? "border-[#d2d2d2] bg-[#f2f2f2] text-[#666]" : "border-[#e1e1e1] bg-white"}`}>
        <div className="mb-[6px] flex items-baseline justify-between gap-[16px]">
          <h1 className="m-0 text-[17px] font-bold">{note.title}</h1>
          <span className={`m-0 text-[12px] ${note.hidden ? "rounded-[4px] bg-[#e2e2e2] px-[8px] py-[2px] text-[#555]" : "text-[#777]"}`}>{note.hidden ? "Hidden" : "Visible"}</span>
        </div>

        <p className="mt-0 mr-0 mb-[10px] ml-0 text-[12px] text-[#777]">{note.createdAt.toLocaleDateString()}</p>

        <p className="mt-0 mr-0 mb-[16px] ml-0 whitespace-pre-wrap">{note.content}</p>

        <div className="flex flex-wrap gap-[6px]">
          {note.tags.map((tag) => (
            <span className={`rounded-[14px] px-[9px] py-[1px] text-[12px] text-[#666] ${note.hidden ? "bg-[#e5e5e5]" : "bg-[#f2f2f2]"}`} key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </article>

      <div className="flex flex-wrap gap-[10px]">
        <Link className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111]" to="/notes">
          Return
        </Link>
        <Link className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111]" to={`/notes/${note.id}/edit`}>
          Edit
        </Link>
      </div>
    </main>
  )
}
