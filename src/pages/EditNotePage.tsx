import { useNavigate, useParams } from "react-router"
import { useForm, type SubmitHandler } from "react-hook-form"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../api.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { useAuthStore } from "../stores/auth.state.ts"
import { useQuery } from "@tanstack/react-query"
import { useEffect, useRef } from "react"
import { useNoteMutation } from "../hooks/useNoteMutation.ts"
import NoteCard from "../components/NoteCard.tsx"

type EditNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

async function fetchNote(id: string | undefined, signal: AbortSignal): Promise<Note> {
  if (!id) {
    throw new Error("Note ID is missing")
  }

  const res = await fetch(`${API_URL}/notes/${id}`, { signal })
  if (!res.ok) {
    throw new Error(`Failed to fetch note: ${res.status}`)
  }
  const data: NoteDTO = await res.json()
  return mapNoteFromDTO(data)
}

export default function EditNotePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const ref = useRef<string | null>(null)
  const navigate = useNavigate()
  const editMutation = useNoteMutation(user?.id)

  const {
    isLoading,
    error,
    data: note,
  } = useQuery<Note | null>({
    queryKey: ["note", id],
    queryFn: ({ signal }) => fetchNote(id, signal),
    enabled: Boolean(id),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<EditNoteFormValues>({
    mode: "onChange",
    defaultValues: {
      title: "",
      content: "",
      hidden: false,
      tags: "",
    },
  })

  useEffect(() => {
    if (!note || !user) {
      return
    }
    if (note.authorId !== user.id) {
      return
    }
    if (id !== note.id) {
      return
    }
    if (ref.current === note.id) {
      return
    }

    reset({
      title: note.title,
      content: note.content,
      hidden: note.hidden,
      tags: note.tags.join(", "),
    })

    ref.current = note.id
  }, [note, reset, id, user])

  const handleFormSubmit: SubmitHandler<EditNoteFormValues> = (values) => {
    if (!note || note.id !== id || note.authorId !== user?.id || editMutation.isPending) return

    editMutation.mutate(
      {
        kind: "edit",
        note: {
          ...note,
          title: values.title.trim(),
          content: values.content,
          hidden: values.hidden,
          tags: values.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        },
      },
      { onSuccess: () => navigate("/notes") }
    )
  }
  const pendingChange = editMutation.isPending ? editMutation.variables : undefined

  if (isLoading) {
    return <p className="text-center">Loading...</p>
  }
  if (error && !note) {
    return <p className="text-center text-danger">Error: {error.message}</p>
  }
  if (!note) {
    return <p className="text-center text-danger">Note not found</p>
  }
  if (!user) {
    return <p className="text-center text-danger">User not found</p>
  }
  if (note.authorId !== user.id) {
    return <p className="text-center text-danger">You cannot edit this note</p>
  }

  return (
    <form
      className="mx-auto mt-0 mb-7.5 box-border w-[calc(100%-40px)] max-w-140 rounded-[7px] border border-line bg-surface p-4.5"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2 placeholder:text-muted focus:border-focus"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value) => {
              return value.trim().length > 0 ? true : "Title is required"
            },
          })}
        />
        {errors.title && <p className="mt-1.25 mr-0 mb-0 ml-0 text-[13px] text-danger">{errors.title.message}</p>}
      </div>
      <div className="mb-2.5">
        <textarea
          className="block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2 placeholder:text-muted focus:border-focus min-h-17.5 resize-y"
          placeholder="Write something..."
          {...register("content")}
        />
      </div>
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2 placeholder:text-muted focus:border-focus"
          type="text"
          placeholder="tag1, tag2, tag3"
          {...register("tags", {
            validate: (value) => {
              const tags = value
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => !!tag)
              return tags.length > 5 ? "Max 5 tags allowed" : true
            },
          })}
        />
        {errors.tags && <p className="mt-1.25 mr-0 mb-0 ml-0 text-[13px] text-danger">{errors.tags.message}</p>}
      </div>
      <div className="mb-2.5">
        <label className="flex items-center gap-1.5 text-[13px] text-muted">
          <input type="checkbox" {...register("hidden")} />
          Hidden
        </label>
      </div>
      {pendingChange?.kind === "edit" && pendingChange.note.id === id && <NoteCard note={pendingChange.note} pending />}
      {editMutation.error && <p className="text-danger">{editMutation.error.message}</p>}
      <div className="mt-4.5 flex flex-wrap gap-2.5 border-t border-line pt-4">
        <button
          className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-ink enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid || editMutation.isPending}
        >
          {editMutation.isPending ? "Saving..." : "Save"}
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-ink enabled:hover:border-focus enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          onClick={() => reset({ title: "", content: "", hidden: false, tags: "" })}
          disabled={editMutation.isPending}
        >
          Clear
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-ink enabled:hover:border-focus enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          onClick={() => navigate(-1)}
          disabled={editMutation.isPending}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
