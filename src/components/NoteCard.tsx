import type { Note } from "../types.ts"
import { Link } from "react-router"
import { useFavoritesStore } from "../stores/favorites.state.ts"
import { useToastStore } from "../stores/toast.state.ts"

interface Props {
  note: Note
  onDelete?: (note: Note) => void
  pending?: boolean
  deleteDisabled?: boolean
}

export default function NoteCard({ note, onDelete, pending = false, deleteDisabled = false }: Props) {
  const isFavorite = useFavoritesStore((state) => state.noteIds.includes(note.id))
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite)

  const heading = (
    <>
      <div className="mb-1.5 flex items-baseline justify-between gap-4">
        <h2 className="m-0 text-[17px] font-bold">{note.title}</h2>
        <p
          className={`m-0 text-[12px] ${note.hidden ? "rounded-sm bg-surface-selected px-2 py-0.5 text-muted" : "text-muted"}`}
        >
          {note.hidden ? "Hidden" : "Visible"}
        </p>
      </div>
      <p className="mt-0 mr-0 mb-2.5 ml-0 text-[12px] text-muted">{note.createdAt.toLocaleString("ru-RU")}</p>
    </>
  )

  return (
    <div
      className={`mb-3 rounded-[7px] border p-4.5 wrap-anywhere ${note.hidden ? "border-line-strong bg-surface-muted text-muted" : "border-line bg-surface"}`}
    >
      {pending ? (
        <>
          <p className="mb-1 text-[12px] text-muted" role="status">
            Saving...
          </p>
          {heading}
          {note.content && <p className="mb-2.5 line-clamp-3 whitespace-pre-wrap">{note.content}</p>}
        </>
      ) : (
        <div className="flex items-start gap-3">
          <Link className="min-w-0 flex-1 text-inherit no-underline hover:text-muted" to={`/notes/${note.id}`}>
            {heading}
          </Link>
          <button
            type="button"
            aria-pressed={isFavorite}
            className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-[5px] border border-transparent text-lg hover:border-line-strong hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 ${isFavorite ? "text-favorite" : "text-muted"}`}
            onClick={() => {
              const added = toggleFavorite(note.id)
              const action = added ? "added to" : "removed from"
              useToastStore.getState().showToast(`Note “${note.title}” ${action} favorites.`)
            }}
          >
            <span className="sr-only">Favorite: {note.title}</span>
            <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-[14px] px-2.25 py-px text-[12px] text-muted ${note.hidden ? "bg-surface-selected" : "bg-surface-muted"}`}
            >
              {tag}
            </span>
          ))}
        </div>
        {!pending && onDelete && (
          <div className="ml-auto flex gap-2">
            <Link
              className="inline-block cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.25 text-ink no-underline hover:border-focus hover:bg-surface-hover"
              to={`/notes/${note.id}/edit`}
            >
              Edit
            </Link>
            <button
              className="inline-block cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.25 text-ink no-underline enabled:hover:border-danger enabled:hover:bg-danger-soft enabled:hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={deleteDisabled}
              onClick={() => onDelete(note)}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
