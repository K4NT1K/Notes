import type { Note, NoteDTO } from "./types.ts"
import { mapNoteFromDTO } from "./utils.ts"

export const API_URL = import.meta.env.VITE_API_URL as string | undefined

if (!API_URL) throw new Error("VITE_API_URL is missing")

export const fetchNotes = async (authorId: string | undefined, signal: AbortSignal): Promise<Note[]> => {
  if (!authorId) throw new Error("Sign in to view notes")

  const params = new URLSearchParams({ _where: JSON.stringify({ authorId: { eq: authorId } }) })
  const data = await get<NoteDTO[]>(`/notes?${params}`, signal, (status) => `Failed to fetch notes: ${status}`)
  return data.map(mapNoteFromDTO)
}

export const fetchNote = async (id: string | undefined, signal: AbortSignal): Promise<Note> => {
  if (!id) throw new Error("Note ID is missing")

  const data = await get<NoteDTO>(`/notes/${id}`, signal, (status) =>
    status === 404 ? "Note not found" : `Could not load note: ${status}`
  )
  return mapNoteFromDTO(data)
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
