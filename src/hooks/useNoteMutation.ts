import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query"
import { API_URL } from "../config.ts"
import type { Note, NoteDTO } from "../types.ts"
import { mapNoteFromDTO, mapNoteToDTO } from "../utils.ts"

export type NoteChange = { kind: "create" | "edit"; note: Note } | { kind: "delete"; id: string }

export const notesKey = (authorId: string | undefined) => ["notes", authorId] as const
const mutationKey = (authorId: string | undefined) => ["note-change", authorId] as const

export function usePendingNoteChanges(authorId: string | undefined) {
  return useMutationState({
    filters: { mutationKey: mutationKey(authorId), exact: true, status: "pending" },
    select: (mutation) => mutation.state.variables as NoteChange,
  })
}

export function applyNoteChanges(notes: Note[], changes: NoteChange[]): Note[] {
  const byId = new Map(notes.map((note) => [note.id, note]))

  changes.forEach((change) => {
    if (change.kind === "delete") {
      byId.delete(change.id)
      return
    }

    const { note } = change
    if (
      change.kind === "create" &&
      notes.some(
        (saved) =>
          saved.createdAt.getTime() === note.createdAt.getTime() &&
          saved.authorId === note.authorId &&
          saved.title === note.title &&
          saved.content === note.content &&
          saved.hidden === note.hidden &&
          saved.tags.join(",") === note.tags.join(",")
      )
    ) {
      return
    }

    byId.set(note.id, note)
  })

  return [...byId.values()]
}

export function useNoteMutation(authorId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: mutationKey(authorId),
    scope: { id: `notes:${authorId}` },
    mutationFn: async (change: NoteChange): Promise<Note | null> => {
      if (!authorId) throw new Error("Sign in to change notes")

      if (change.kind === "delete") {
        const res = await fetch(`${API_URL}/notes/${change.id}`, { method: "DELETE" })
        if (!res.ok) throw new Error(`Failed to delete note (${res.status})`)
        return null
      }

      const { id, ...note } = change.note
      const { title, content, hidden, tags, ...metadata } = mapNoteToDTO(note)
      const fields = { title, content, hidden, tags }
      const isCreate = change.kind === "create"
      const res = await fetch(isCreate ? `${API_URL}/notes` : `${API_URL}/notes/${id}`, {
        method: isCreate ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isCreate ? { ...fields, ...metadata } : fields),
      })

      if (!res.ok) throw new Error(`Could not ${isCreate ? "create" : "update"} note (${res.status})`)
      const saved: NoteDTO = await res.json()
      return mapNoteFromDTO(saved)
    },
    onSuccess: async (saved, change) => {
      const listKey = notesKey(authorId)
      const id = change.kind === "delete" ? change.id : saved?.id
      if (!id) return

      const detailKey = ["note", id] as const

      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey, exact: true }),
        queryClient.cancelQueries({ queryKey: detailKey, exact: true }),
      ])

      if (change.kind === "delete") {
        queryClient.setQueryData<Note[]>(listKey, (notes) => notes?.filter((note) => note.id !== change.id))
        queryClient.setQueryData<Note | null>(detailKey, (note) => (note === undefined ? undefined : null))
      } else if (saved) {
        queryClient.setQueryData<Note[]>(
          listKey,
          (notes) => notes && applyNoteChanges(notes, [{ kind: "edit", note: saved }])
        )
        queryClient.setQueryData(detailKey, saved)
      }

      await queryClient.invalidateQueries({ queryKey: listKey, exact: true })
    },
  })
}
