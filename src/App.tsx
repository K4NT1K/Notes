import type { Note, NoteDTO, NoteFilter } from "./types"
import { useEffect, useState } from "react"
import NoteCard from "./NoteCard.tsx"
import CreateNoteForm from "./CreateNoteForm.tsx"
import { mapNoteFromDTO } from "./utils.ts"
import { API_URL } from "./config.ts"
import styles from "./css/App.module.css"
import NoteFilterForm from "./NoteFilterForm.tsx"

function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [filters, setFilters] = useState<NoteFilter>({
    showHidden: () => {},
    sort: (params) => params.set("_sort", "-createdAt"),
  })

  const queryParams = (filters: NoteFilter) => {
    const params = new URLSearchParams()
    Object.values(filters).forEach((fn) => fn(params))
    const tags = params.getAll("tags")
    params.delete("tags")
    const query = params.toString() ? `?${params.toString()}` : ""
    return { query, tags }
  }

  const [error, setError] = useState<string | null>(null)

  const applyNotes = (data: NoteDTO[]) => {
    const { tags } = queryParams(filters)
    let mapped = data.map(mapNoteFromDTO)
    if (tags.length > 0) {
      mapped = mapped.filter((note) => tags.some((tag) => note.tags.includes(tag)))
    }
    setNotes(mapped)
  }

  const loadNotes = () => {
    return fetch(`${API_URL}/notes${queryParams(filters).query}`)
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
        setAllTags([...new Set(data.flatMap((note) => note.tags))])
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
  }, [filters])

  const handleSubmit = (note: Omit<Note, "id">) => {
    fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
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
        if (!res.ok) {
          throw new Error("Failed to delete note")
        }
        return fetch(`${API_URL}/notes${queryParams(filters).query}`)
      })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch notes")
        }
        return res.json()
      })
      .then((note: NoteDTO[]) => {
        const { tags } = queryParams(filters)
        let mapped = note.map(mapNoteFromDTO)
        if (tags.length > 0) {
          mapped = mapped.filter((note) => tags.some((tag) => note.tags.includes(tag)))
        }
        setNotes(mapped)
        loadAllTags()
      })
      .catch((error) => {
        console.error("Error deleting note:", error)
      })
  }

  const handleFilterChange = (filter: string, fn: (params: URLSearchParams) => void) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm onSubmit={handleSubmit} />
      <NoteFilterForm allTags={allTags} onFilterChange={handleFilterChange} />
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleDelete} />
      ))}
      {error && <p>{error}</p>}
    </div>
  )
}

export default App
