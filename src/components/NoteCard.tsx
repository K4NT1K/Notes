import type { Note } from "../types.ts"
import { Link } from "react-router"
import { useFavoritesStore } from "../stores/favorites.state.ts"

interface Props {
  note: Note
  onDelete?: (id: string) => void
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
          className={`m-0 text-[12px] ${note.hidden ? "rounded-sm bg-[#e2e2e2] px-2 py-0.5 text-[#555]" : "text-[#777]"}`}
        >
          {note.hidden ? "Hidden" : "Visible"}
        </p>
      </div>
      <p className="mt-0 mr-0 mb-2.5 ml-0 text-[12px] text-[#777]">{note.createdAt.toLocaleString("ru-RU")}</p>
    </>
  )

  return (
    <div
      className={`mb-3 rounded-[7px] border p-4.5 wrap-anywhere ${note.hidden ? "border-[#d2d2d2] bg-[#f2f2f2] text-[#666]" : "border-[#e1e1e1] bg-white"}`}
    >
      {pending ? (
        <>
          <p className="mb-1 text-[12px] text-[#666]" role="status">
            Saving...
          </p>
          {heading}
          {note.content && <p className="mb-2.5 line-clamp-3 whitespace-pre-wrap">{note.content}</p>}
        </>
      ) : (
        <div className="flex items-start gap-3">
          <Link className="min-w-0 flex-1 text-inherit no-underline hover:text-[#666]" to={`/notes/${note.id}`}>
            {heading}
          </Link>
          <button
            type="button"
            aria-label={`Favorite: ${note.title}`}
            aria-pressed={isFavorite}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-[5px] border border-transparent text-lg hover:border-[#ddd] hover:bg-[#f1f1f1] focus-visible:outline-2 focus-visible:outline-offset-2 ${isFavorite ? "text-yellow-400" : "text-[#666]"}`}
            onClick={() => toggleFavorite(note.id)}
          >
            <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-[14px] px-2.25 py-px text-[12px] text-[#666] ${note.hidden ? "bg-[#e5e5e5]" : "bg-[#f2f2f2]"}`}
            >
              {tag}
            </span>
          ))}
        </div>
        {!pending && onDelete && (
          <div className="ml-auto flex gap-2">
            <Link
              className="inline-block cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.25 text-[#444] no-underline hover:border-[#aaa] hover:bg-[#f1f1f1]"
              to={`/notes/${note.id}/edit`}
            >
              Edit
            </Link>
            <button
              className="inline-block cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.25 text-[#444] no-underline enabled:hover:border-[#b42318] enabled:hover:bg-[#fff1f0] enabled:hover:text-[#b42318] disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={deleteDisabled}
              onClick={() => onDelete(note.id)}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
