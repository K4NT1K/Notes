import { useNavigate, useParams } from "react-router"
import { useForm } from "react-hook-form"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../config.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query"
import { useEffect, useRef } from "react"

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
  const { user } = useAuthContext()
  const ref = useRef<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { isLoading, error, data: note } = useQuery<Note>({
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

  const editMutation = useMutation({
    mutationFn: async (values: EditNoteFormValues): Promise<Note> => {
      if (!id) {
        throw new Error("Note ID is missing")
      }

      const tags = values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag)

      const res = await fetch(`${API_URL}/notes/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: values.title.trim(),
          content: values.content,
          hidden: values.hidden,
          tags: tags.length > 0 ? `,${tags.join(",")},` : "",
        }),
      })

      if (!res.ok) {
        throw new Error(`Failed to update note: ${res.status}`)
      }

      const data: NoteDTO = await res.json()
      return mapNoteFromDTO(data)
    },

    onSuccess: async (note) => {
      queryClient.setQueryData(["note", note.id], note )

      await queryClient.invalidateQueries({ queryKey: ["notes", note.authorId] })

      navigate("/notes")
    },
  })

  if (isLoading) {
    return <p className="text-center">Loading...</p>
  }
  if (error && !note) {
    return <p className="text-center text-red-500">Error: {error.message}</p>
  }
  if (!note) {
    return <p className="text-center text-red-500">Note not found</p>
  }
  if (!user) {
    return <p className="text-center text-red-500">User not found</p>
  }
  if (note.authorId !== user.id) {
    return <p className="text-center text-black-500">You cannot edit this note</p>
  }

  return (
    <form
      className="mx-auto mt-0 mb-7.5 box-border w-[calc(100%-40px)] max-w-140 rounded-[7px] border border-[#e1e1e1] bg-white p-4.5"
      onSubmit={handleSubmit((values) => editMutation.mutate(values))}
    >
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:border-black focus:outline-none"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value) => {
              return value.trim().length > 0 ? true : "Title is required"
            },
          })}
        />
        {errors.title && <p className="mt-1.25 mr-0 mb-0 ml-0 text-[13px] text-[#b42318]">{errors.title.message}</p>}
      </div>
      <div className="mb-2.5">
        <textarea
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:border-black focus:outline-none min-h-17.5 resize-y"
          placeholder="Write something..."
          {...register("content")}
        />
      </div>
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:border-black focus:outline-none"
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
        {errors.tags && <p className="mt-1.25 mr-0 mb-0 ml-0 text-[13px] text-[#b42318]">{errors.tags.message}</p>}
      </div>
      <div className="mb-2.5">
        <label className="flex items-center gap-1.5 text-[13px] text-[#666]">
          <input type="checkbox" {...register("hidden")} />
          Hidden
        </label>
      </div>
      {editMutation.error && (
        <p className="text-red-500">{editMutation.error.message}</p>
      )}
      <div className="mt-4.5 flex flex-wrap gap-2.5 border-t border-[#111] pt-4">
        <button
          className="cursor-pointer rounded-[5px] border px-3.5 py-1.5 text-black hover:bg-[#eee] disabled:border-[#a0a0a0] disabled:bg-[#a0a0a0]"
          type="submit"
          disabled={!isValid || editMutation.isPending}
        >
          {editMutation.isPending ? "Saving..." : "Save"}
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] enabled:hover:border-[#aaa] enabled:hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          onClick={() => reset({ title: "", content: "", hidden: false, tags: "" })}
          disabled={editMutation.isPending}
        >
          Clear
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] enabled:hover:border-[#aaa] enabled:hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50"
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
