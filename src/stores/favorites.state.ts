import {create} from 'zustand'
import {
  persist
} from 'zustand/middleware'

  interface FavoritesState {
    noteIds: string[]
  toggleFavorite: (noteId: string) => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      noteIds: [],
      toggleFavorite: (noteId: string) =>
        set((state) => ({
        noteIds: state.noteIds.includes(noteId) ? state.noteIds.filter((id) => id !== noteId) : [...state.noteIds, noteId],
      })),
    }),
    { name: 'favorites' }
  )
)
