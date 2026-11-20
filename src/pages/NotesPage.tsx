import type { Note, NoteDTO } from "../types"
import NoteCard from "../components/NoteCard.tsx"
import { mapNoteFromDTO } from "../utils.ts"
import { API_URL } from "../config.ts"
import NoteFilterForm from "../components/NoteFilterForm.tsx"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import { Link } from "react-router"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { applyNoteChanges, notesKey, useNoteMutation, usePendingNoteChanges } from "../hooks/useNoteMutation.ts"

async function fetchNotes(authorId: string | undefined, signal: AbortSignal): Promise<Note[]> {
  if (!authorId) throw new Error("Sign in to view notes")

  const params = new URLSearchParams({ _where: JSON.stringify({ authorId: { eq: authorId } }) })
  const res = await fetch(`${API_URL}/notes?${params}`, { signal })
  if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status}`)
  const data: NoteDTO[] = await res.json()
  return data.map(mapNoteFromDTO)
}

export default function NotesPage() {
  const { user } = useAuthContext()
  const userId = user?.id
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [showHidden, setShowHidden] = useState(true)
  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const notesQuery = useQuery({
    queryKey: notesKey(userId),
    queryFn: ({ signal }) => fetchNotes(userId, signal),
    enabled: Boolean(userId),
    staleTime: 30_000,
  })

  const pendingChanges = usePendingNoteChanges(userId)
  const deleteMutation = useNoteMutation(userId)
  const allNotes = applyNoteChanges(notesQuery.data ?? [], pendingChanges)
  const allTags = [...new Set([...allNotes.flatMap((note) => note.tags), ...selectedTags])]
  const titleFilter = search.trim().toLowerCase()
  const tagFilter = new Set(selectedTags.map((tag) => tag.toLowerCase()))
  const notes = allNotes
    .filter(
      (note) =>
        (showHidden || !note.hidden) &&
        note.title.toLowerCase().includes(titleFilter) &&
        (tagFilter.size === 0 || note.tags.some((tag) => tagFilter.has(tag.toLowerCase())))
    )
    .sort((a, b) =>
      sort === "newest" ? b.createdAt.getTime() - a.createdAt.getTime() : a.createdAt.getTime() - b.createdAt.getTime()
    )
  const pendingIds = new Set(pendingChanges.flatMap((change) => (change.kind === "delete" ? [] : [change.note.id])))

  const handleDelete = (id: string) => {
    if (deleteMutation.isPending) return
    deleteMutation.mutate({ kind: "delete", id })
  }

  return (
    <div className="mx-auto max-w-150 px-5 pt-0 pb-7.5">
      <NoteFilterForm
        allTags={allTags}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
        search={search}
        onSearchChange={setSearch}
        showHidden={showHidden}
        onShowHiddenChange={setShowHidden}
        sort={sort}
        onSortChange={setSort}
      />
      <div className="mb-4 flex justify-end">
        <Link
          className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-2 text-[12px] text-white no-underline hover:bg-[#111]"
          to="/notes/create"
        >
          + Create Note
        </Link>
      </div>
      {notesQuery.isLoading && <p>Loading notes...</p>}
      {notesQuery.isFetching && !notesQuery.isLoading && <p>Updating notes...</p>}
      {notesQuery.error && <p>Error loading notes: {notesQuery.error.message}</p>}
      {deleteMutation.error && <p role="alert">{deleteMutation.error.message}</p>}
      {notesQuery.isSuccess && notes.length === 0 && <p>No notes found.</p>}

      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onDelete={handleDelete}
          pending={pendingIds.has(note.id)}
          deleteDisabled={deleteMutation.isPending}
        />
      ))}
    </div>
  )
}
