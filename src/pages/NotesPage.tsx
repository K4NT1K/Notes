import type { Note, NoteDTO, NoteFilter, NoteQuery } from "../types"
import { useEffect, useState } from "react"
import NoteCard from "../components/NoteCard.tsx"
import { mapNoteFromDTO } from "../utils.ts"
import { API_URL } from "../config.ts"
import NoteFilterForm from "../components/NoteFilterForm.tsx"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import { Link } from "react-router"

export default function NotesPage() {
  const { user } = useAuthContext()
  const [notes, setNotes] = useState<Note[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [filters, setFilters] = useState<NoteFilter>({
    sort: (query) => query.sort = "-createdAt",
    authorId: (query) => query.where.authorId = { eq: user!.id }, 
  })

  const buildQueryString = (filters: NoteFilter, tags: string[]) => {
    const query: NoteQuery = { where: {} }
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

  const [error, setError] = useState<string | null>(null)

  const applyNotes = (data: NoteDTO[]) => {
    setNotes(data.map(mapNoteFromDTO))
  }

  const loadNotes = () => {
    return fetch(`${API_URL}/notes${queryString}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status}`)
        return res.json()
      })
      .then((data: NoteDTO[]) => {
        applyNotes(data)
        setError(null)
      })
  }

  const loadAllTags = () => {
    if (!user) {
      return Promise.resolve()
    } else {
      const params = new URLSearchParams()
      params.set(
        "_where",
        JSON.stringify({
          authorId: { eq: user.id },
        }),
      )
    return fetch(`${API_URL}/notes?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch tags: ${res.status}`)
        return res.json()
      })
      .then((data: NoteDTO[]) => {
        setAllTags([...new Set(data.flatMap((note) => mapNoteFromDTO(note).tags))])
      })
    }
  }

  useEffect(() => {
    loadAllTags().catch((err) => {
      console.error(err)
      setError("Could not load tags")
    })
  }, [])

  useEffect(() => {
    loadNotes().catch((err) => {
      console.error(err)
      setError("Could not load notes")
    })
  }, [queryString])

  const handleDelete = (id: string) => {
    fetch(`${API_URL}/notes/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete note")
        return Promise.all([loadNotes(), loadAllTags()])
      })
      .catch((error) => {
        console.error("Error deleting note:", error)
      })
  }

  const handleFilterChange = (filter: string, fn: (query: NoteQuery) => void) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  return (
    <div className="mx-auto max-w-[600px] px-[20px] pt-0 pb-[30px]">
      <NoteFilterForm
        allTags={allTags}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
        onFilterChange={handleFilterChange}
      />
      <div className="mb-[16px] flex justify-end">
        <Link className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111]" to="/notes/create">
          + Create Note
        </Link>
      </div>
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleDelete} />
      ))}
      {error && <p>{error}</p>}
    </div>
  )
}
