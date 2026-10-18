import type { Note, NoteDTO, NoteFilter, NoteQuery } from "./types"
import { useEffect, useState } from "react"
import NoteCard from "./NoteCard.tsx"
import CreateNoteForm from "./CreateNoteForm.tsx"
import { mapNoteFromDTO, mapNoteToDTO } from "./utils.ts"
import { API_URL } from "./config.ts"
import styles from "./css/App.module.css"
import NoteFilterForm from "./NoteFilterForm.tsx"

function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [filters, setFilters] = useState<NoteFilter>({
    sort: (query) => {
      query.sort = "-createdAt"
    },
  })
  const [selectedTags, setSelectedTags] = useState<string[]>([])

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
    return fetch(`${API_URL}/notes`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch tags: ${res.status}`)
        return res.json()
      })
      .then((data: NoteDTO[]) => {
        setAllTags([...new Set(data.flatMap((note) => mapNoteFromDTO(note).tags))])
      })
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

  const handleSubmit = (note: Omit<Note, "id">) => {
    fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mapNoteToDTO(note)),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to create note: ${res.status}`)
        return res.json()
      })
      .then(() => Promise.all([loadNotes(), loadAllTags()]))
      .catch((err) => {
        console.error(err)
        setError("Could not create note")
      })
  }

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
    <div className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm onSubmit={handleSubmit} />
      <NoteFilterForm
        allTags={allTags}
        selectedTags={selectedTags}
        onTagsChange={setSelectedTags}
        onFilterChange={handleFilterChange}
      />
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleDelete} />
      ))}
      {error && <p>{error}</p>}
    </div>
  )
}

export default App
