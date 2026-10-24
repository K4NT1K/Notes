import type { Note } from "../types.ts"
import styles from "../css/NoteCard.module.css"
import { Link } from "react-router"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({ note, onDelete }: Props) {
  return (
    <div className={`${styles.container} ${note.hidden ? styles.hidden : ""}`}>
      <div className={styles.heading}>
        <h2 className={styles.noteTitle}>
          <Link className={styles.titleLink} to={`/notes/${note.id}`}>{note.title}</Link>
        </h2>
        <p className={styles.badge}>{note.hidden ? "Hidden" : "Visible"}</p>
      </div>
      <p className={styles.date}>{note.createdAt.toLocaleDateString()}</p>
      <p className={styles.content}>{note.content}</p>
      <div className={styles.row}>
        <div className={styles.tags}>
          {note.tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className={styles.actions}>
          <Link className={styles.editLink} to={`/notes/${note.id}/edit`}>
            Edit
          </Link>
          <button className={styles.deleteButton} onClick={() => onDelete(note.id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
