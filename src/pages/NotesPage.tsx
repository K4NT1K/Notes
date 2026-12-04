import { fetchNotes } from "../api.ts"
import NoteCard from "../components/NoteCard.tsx"
import NoteFilterForm from "../components/NoteFilterForm.tsx"
import { useAuthStore } from "../stores/auth.state.ts"
import { Link } from "react-router"
import { useState } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { applyNoteChanges, notesKey, useNoteMutation, usePendingNoteChanges } from "../hooks/useNoteMutation.ts"
import type { Note } from "../types.ts"

export default function NotesPage() {
  const { user } = useAuthStore()
  const userId = user?.id
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [showHidden, setShowHidden] = useState(true)
  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const titleFilter = search.trim().toLowerCase()
  const notesQuery = useInfiniteQuery({
    queryKey: [...notesKey(userId), titleFilter, sort],
    queryFn: ({ signal, pageParam }) => fetchNotes(userId, signal, pageParam, titleFilter, sort),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.next,
  })

  const pendingChanges = usePendingNoteChanges(userId)
  const deleteMutation = useNoteMutation(userId)
  const loadedNotes = notesQuery.data?.pages.flatMap((page) => page.data) ?? []
  const allNotes = applyNoteChanges(loadedNotes, pendingChanges)
  const allTags = [...new Set([...allNotes.flatMap((note) => note.tags), ...selectedTags])]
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

  const handleDelete = ({ id, title }: Note) => {
    if (deleteMutation.isPending) return
    deleteMutation.mutate({ kind: "delete", id, title })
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
          className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-2 text-[12px] text-on-action no-underline hover:bg-action-hover"
          to="/notes/create"
        >
          + Create Note
        </Link>
      </div>
      {notesQuery.isLoading && <p>Loading notes...</p>}
      {notesQuery.isFetching && !notesQuery.isLoading && (
        <p className="mb-2 flex items-center gap-2 text-[13px] text-ink">
          <span
            aria-hidden="true"
            className="size-3.5 shrink-0 rounded-full border-2 border-surface-selected border-t-action motion-safe:animate-spin"
          />
          Updating notes...
        </p>
      )}
      {notesQuery.error && <p className="text-danger">Error loading notes: {notesQuery.error.message}</p>}
      {deleteMutation.error && <p className="text-danger" role="alert">{deleteMutation.error.message}</p>}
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

      {notesQuery.hasNextPage && (
        <button
          className="mt-4.5 cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-on-action enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => notesQuery.fetchNextPage()}
          disabled={!notesQuery.hasNextPage || notesQuery.isFetchingNextPage}
        >
          {notesQuery.isFetchingNextPage ? "Loading..." : notesQuery.hasNextPage ? "Load more" : "No more notes"}
        </button>
      )}
    </div>
  )
}
