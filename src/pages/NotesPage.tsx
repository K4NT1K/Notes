import type { Note, NoteDTO, NoteFilter, NoteQuery } from "../types"
import NoteCard from "../components/NoteCard.tsx"
import { mapNoteFromDTO } from "../utils.ts"
import { API_URL } from "../config.ts"
import NoteFilterForm from "../components/NoteFilterForm.tsx"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import { Link } from "react-router"
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export default function NotesPage() {
  const { user } = useAuthContext()
  const userId = user?.id
  const queryClient = useQueryClient()
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [filters, setFilters] = useState<NoteFilter>({
    sort: (query) => (query.sort = "-createdAt"),
  })

  const buildQueryString = (filters: NoteFilter, tags: string[]) => {
    const query: NoteQuery = {
      where: {
        authorId: { eq: userId },
      },
    }
    Object.values(filters).forEach((fn) => fn(query))
    if (tags.length > 0) {
      query.where.or = tags.map((tag) => ({ tags: { contains: `,${tag},` } }))
    }
    const params = new URLSearchParams()
    if (Object.keys(query.where).length > 0) {
      params.set("_where", JSON.stringify(query.where))
    }
    if (query.sort) {
      params.set("_sort", query.sort)
    }
    return params.toString() ? `?${params.toString()}` : ""
  }

  const queryString = buildQueryString(filters, selectedTags)

  const notesQuery = useQuery({
    queryKey: ["notes", userId, "list", queryString],
    queryFn: ({ signal }) => fetchNotes(queryString, signal),
    enabled: Boolean(userId),
    staleTime: 30_000,
  })

  const notes = notesQuery.data ?? []

  async function fetchNotes(queryString: string, signal: AbortSignal): Promise<Note[]> {
    const res = await fetch(`${API_URL}/notes${queryString}`, { signal })
    if (!res.ok) {
      throw new Error(`Failed to fetch notes: ${res.status}`)
    }
    const data = await res.json()
    return data.map((note: NoteDTO) => mapNoteFromDTO(note))
  }

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_URL}/notes/${id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        throw new Error(`Failed to delete note: ${res.status}`)
      }
    },

    onSuccess: async (_, id) => {
      queryClient.removeQueries({ queryKey: ["notes", id], exact: true })

      await queryClient.invalidateQueries({ queryKey: ["notes", userId] })
    },
  })

  const handleDelete = (id: string) => {
    if (deleteMutation.isPending) return
    deleteMutation.mutate(id)
  }

  const handleFilterChange = (filter: string, fn: (query: NoteQuery) => void) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  const tagsParams = new URLSearchParams({
    _where: JSON.stringify({ authorId: { eq: userId } }),
  })

  const tagsQueryString = `?${tagsParams.toString()}`

  const tagsQuery = useQuery({
    queryKey: ["notes", userId, "tags"],
    queryFn: ({ signal }) => fetchNotes(tagsQueryString, signal),
    select: (notes) => [...new Set(notes.flatMap((note) => note.tags))],
    enabled: Boolean(userId),
    staleTime: 30_000,
  })

  const allTags = tagsQuery.data ?? []

  return (
    <div className="mx-auto max-w-150 px-5 pt-0 pb-7.5">
      <NoteFilterForm
        allTags={allTags}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
        onFilterChange={handleFilterChange}
      />
      <div className="mb-4 flex justify-end">
        <Link
          className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline hover:bg-[#111]"
          to="/notes/create"
        >
          + Create Note
        </Link>
      </div>
      {notesQuery.isLoading && <p>Loading notes...</p>}

      {notesQuery.isFetching && !notesQuery.isLoading && <p>Updating notes...</p>}

      {notesQuery.error && <p>Error loading notes: {notesQuery.error.message}</p>}

      {tagsQuery.error && <p>Error loading tags: {tagsQuery.error.message}</p>}

      {deleteMutation.error && <p>Error deleting note: {deleteMutation.error.message}</p>}

      {notesQuery.isSuccess && notes.length === 0 && <p>No notes found.</p>}

      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleDelete} />
      ))}
    </div>
  )
}
