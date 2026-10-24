import type { Note } from "../types.ts"
import { Link } from "react-router"

interface Props {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({ note, onDelete }: Props) {
  return (
    <div className={`mb-[12px] rounded-[7px] border p-[18px] [overflow-wrap:anywhere] ${note.hidden ? "border-[#d2d2d2] bg-[#f2f2f2] text-[#666]" : "border-[#e1e1e1] bg-white"}`}>
      <div className="mb-[6px] flex items-baseline justify-between gap-[16px]">
        <h2 className="m-0 text-[17px] font-bold">
          <Link className="text-inherit no-underline hover:text-[#666]" to={`/notes/${note.id}`}>{note.title}</Link>
        </h2>
        <p className={`m-0 text-[12px] ${note.hidden ? "rounded-[4px] bg-[#e2e2e2] px-[8px] py-[2px] text-[#555]" : "text-[#777]"}`}>{note.hidden ? "Hidden" : "Visible"}</p>
      </div>
      <p className="mt-0 mr-0 mb-[10px] ml-0 text-[12px] text-[#777]">{note.createdAt.toLocaleDateString()}</p>
      <p className="mt-0 mr-0 mb-[16px] ml-0 whitespace-pre-wrap">{note.content}</p>
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <div className="flex flex-wrap gap-[6px]">
          {note.tags.map((tag) => (
            <span key={tag} className={`rounded-[14px] px-[9px] py-[1px] text-[12px] text-[#666] ${note.hidden ? "bg-[#e5e5e5]" : "bg-[#f2f2f2]"}`}>
              {tag}
            </span>
          ))}
        </div>
        <div className="ml-auto flex gap-[8px]">
          <Link className="inline-block cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[14px] py-[5px] text-[#444] no-underline hover:border-[#aaa] hover:bg-[#f1f1f1]" to={`/notes/${note.id}/edit`}>
            Edit
          </Link>
          <button className="inline-block cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[14px] py-[5px] text-[#444] no-underline hover:border-[#b42318] hover:bg-[#fff1f0] hover:text-[#b42318]" onClick={() => onDelete(note.id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
