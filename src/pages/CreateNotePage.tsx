import type { Note } from "../types.ts"
import { useForm, type SubmitHandler } from "react-hook-form"
import { useNavigate } from "react-router"
import { useState } from "react"
import { API_URL } from "../config.ts"
import { mapNoteToDTO } from "../utils.ts"
import { useAuthContext } from "../hooks/useAuthContext.tsx"

type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNotePage() {
  const { user } = useAuthContext()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateNoteFormValues>({
    mode: "onChange",
  })

  const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (data) => {
    handleCreateNote({
      title: data.title.trim(),
      content: data.content.trim(),
      createdAt: new Date(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => !!tag),
    })
  }

  const handleCreateNote = (note: Omit<Note, "id" | "authorId">) => {
    setError(null)

    fetch(`${API_URL}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mapNoteToDTO({ ...note, authorId: user!.id })),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to create note: ${res.status}`)
        return res.json()
      })
      .then(() => navigate("/notes"))
      .catch((err) => {
        console.error(err)
        setError("Could not create note")
      })
  }

  return (
    <form
      className="mx-auto mt-0 mb-7.5 box-border w-[calc(100%-40px)] max-w-140 rounded-[7px] border border-[#e1e1e1] bg-white p-4.5"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:outline-none"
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
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:outline-none min-h-17.5 resize-y"
          placeholder="Write something..."
          {...register("content")}
        />
      </div>
      <div className="mb-2.5">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2 focus:outline-none"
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
      <div className="mt-4.5 flex flex-wrap gap-2.5 border-t border-[#eee] pt-4">
        <button
          className="rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-white hover:bg-[#111] disabled:cursor-not-allowed"
          type="submit"
          disabled={!isValid}
        >
          Add note
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] hover:border-[#aaa] hover:bg-[#f1f1f1]"
          type="button"
          onClick={() => reset()}
        >
          Clear
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] hover:border-[#aaa] hover:bg-[#f1f1f1]"
          type="button"
          onClick={() => navigate(-1)}
        >
          Cancel
        </button>
      </div>
      {error && <p>{error}</p>}
    </form>
  )
}
