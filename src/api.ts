import type { Note, NoteDTO } from "./types.ts"
import { mapNoteFromDTO } from "./utils.ts"

export const API_URL = import.meta.env.VITE_API_URL as string | undefined

if (!API_URL) throw new Error("VITE_API_URL is missing")

interface NotesResponse {
  data: NoteDTO[]
  first: number
  last: number
  next: number | null
  prev: number | null
  items: number
  pages: number
}

export const fetchNotes = async (
  authorId: string | undefined,
  signal: AbortSignal,
  page: number,
  search: string,
  sort: "newest" | "oldest"
) => {
  if (!authorId) throw new Error("Sign in to view notes")

  const where = {
    authorId: { eq: authorId },
    ...(search ? { title: { contains: search } } : {}),
  }
  const params = new URLSearchParams({ _where: JSON.stringify(where) })
  params.set("_page", page.toString())
  params.set("_per_page", "2")
  params.set("_sort", sort === "newest" ? "-createdAt,id" : "createdAt,id")
  const body = await get<NotesResponse>(`/notes?${params}`, signal, (status) => `Failed to fetch notes: ${status}`)
  return {
    ...body,
    data: body.data.map(mapNoteFromDTO),
  }
}

export const fetchNote = async (id: string | undefined, signal: AbortSignal): Promise<Note> => {
  if (!id) throw new Error("Note ID is missing")

  const body = await get<NoteDTO>(`/notes/${id}`, signal, (status) =>
    status === 404 ? "Note not found" : `Could not load note: ${status}`
  )
  return mapNoteFromDTO(body)
}

async function get<T>(
  path: string,
  signal: AbortSignal,
  errorMessage = (status: number) => `Failed to fetch ${path}: ${status}`
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal })
  if (!res.ok) {
    throw new Error(errorMessage(res.status))
  }
  return res.json() as Promise<T>
}
