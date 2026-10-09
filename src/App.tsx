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
  const [filters, setFilters] = useState<NoteFilter>({
    showHidden: () => {},
    sort: (params) => params.set("_sort", "-createdAt"),
  })

  const handleFilterChange = (filter: string, fn: (params: URLSearchParams) => void) => {
    setFilters((prev) => ({ ...prev, [filter]: fn }))
  }

  useEffect(() => {
    const params = new URLSearchParams()
    Object.values(filters).forEach((fn) => fn(params))
    const query = params.toString() ? `?${params.toString()}` : ""

    fetch(`${API_URL}/notes${query}`)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`)
        return res.json()
      })
      .then((data: NoteDTO[]) => setNotes(data.map(mapNoteFromDTO)))
  }, [filters])

  const handleSubmit = (note: Omit<Note, "id">) => {
    fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(note),
    })
      .then((res) => res.json())
      .then((note: NoteDTO) => {
        setNotes((data) => [mapNoteFromDTO(note), ...data])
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
        return fetch(`${API_URL}/notes`)
      })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch notes")
        }
        return res.json()
      })
      .then((data: NoteDTO[]) => setNotes(data.map(mapNoteFromDTO)))
      .catch((error) => {
        console.error("Error deleting note:", error)
      })
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm onSubmit={handleSubmit} />
      <NoteFilterForm onFilterChange={handleFilterChange} />
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleDelete} />
      ))}
    </div>
  )
}

export default App
