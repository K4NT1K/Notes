import { API_URL } from "./config.ts"
import type { Note, NoteDTO } from "./types.ts"
import { mapNoteFromDTO } from "./utils.ts"

export const fetchNotes = async (authorId: string | undefined, signal: AbortSignal): Promise<Note[]> => {
  if (!authorId) throw new Error("Sign in to view notes")

  const params = new URLSearchParams({ _where: JSON.stringify({ authorId: { eq: authorId } }) })
  const res = await fetch(`${API_URL}/notes?${params}`, { signal })
  if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status}`)
  const data: NoteDTO[] = await res.json()
  return data.map(mapNoteFromDTO)
}

export const fetchNote = async (id: string | undefined, signal: AbortSignal): Promise<Note> => {
  if (!id) throw new Error("Note ID is missing")

  const res = await fetch(`${API_URL}/notes/${id}`, { signal })
  if (!res.ok) {
    throw new Error(res.status === 404 ? "Note not found" : `Could not load note: ${res.status}`)
  }
  const data: NoteDTO = await res.json()
  return mapNoteFromDTO(data)
}
