import { create } from "zustand"
import { persist } from "zustand/middleware"

interface FavoritesState {
  noteIds: string[]
  toggleFavorite: (noteId: string) => boolean
  removeFavorite: (noteId: string) => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      noteIds: [],
      toggleFavorite: (noteId) => {
        const { noteIds } = get()
        const wasFavorite = noteIds.includes(noteId)
        set({ noteIds: wasFavorite ? noteIds.filter((id) => id !== noteId) : [...noteIds, noteId] })
        return !wasFavorite
      },
      removeFavorite: (noteId) => {
        const { noteIds } = get()
        if (noteIds.includes(noteId)) {
          set({ noteIds: noteIds.filter((id) => id !== noteId) })
        }
      },
    }),
    { name: "favorites", partialize: ({ noteIds }) => ({ noteIds }) }
  )
)
