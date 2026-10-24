import { Link, useParams } from "react-router"
import { useEffect, useState } from "react"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../config.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import styles from "../css/NoteCard.module.css"
import appStyles from "../css/App.module.css"

export default function NotePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthContext()
  const userId = user?.id

  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setError(null)
    setNote(null)

    if (!id || !userId) {
      setError("Note or user is missing")
      return
    }

    fetch(`${API_URL}/notes/${id}`)
      .then((res) => {
        if (res.status === 404) {
          throw new Error("Note not found")
        }

        if (!res.ok) {
          throw new Error("Could not load note")
        }

        return res.json()
      })
      .then((data: NoteDTO) => {
        const loadedNote = mapNoteFromDTO(data)

        if (loadedNote.authorId !== userId) {
          throw new Error("You cannot view this note")
        }

        setNote(loadedNote)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load note")
      })
  }, [id, userId])

  if (error || !note) {
    return (
      <main>
        <p>{error || "Note not found"}</p>
        <Link to="/notes">Back to notes</Link>
      </main>
    )
  }

  return (
    <main className={appStyles.page}>
      <article className={`${styles.container} ${note.hidden ? styles.hidden : ""}`}>
        <div className={styles.heading}>
          <h1 className={styles.noteTitle}>{note.title}</h1>
          <span className={styles.badge}>{note.hidden ? "Hidden" : "Visible"}</span>
        </div>

        <p className={styles.date}>{note.createdAt.toLocaleDateString()}</p>

        <p className={styles.content}>{note.content}</p>

        <div className={styles.tags}>
          {note.tags.map((tag) => (
            <span className={styles.tag} key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </article>

      <div className={appStyles.homeActions}>
        <Link className={appStyles.primaryLink} to="/notes">
          Return
        </Link>
        <Link className={appStyles.primaryLink} to={`/notes/${note.id}/edit`}>
          Edit
        </Link>
      </div>
    </main>
  )
}
