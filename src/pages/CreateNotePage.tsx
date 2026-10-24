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
    handleCreateNote ({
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
    <form className="mx-auto mt-0 mb-[30px] box-border w-[calc(100%_-_40px)] max-w-[560px] rounded-[7px] border border-[#e1e1e1] bg-white p-[18px]" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="mb-[10px]">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[8px] focus:border-black focus:[outline:none]"
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value) => {
              return value.trim().length > 0 ? true : "Title is required"
            },
          })}
        />
        {errors.title && <p className="mt-[5px] mr-0 mb-0 ml-0 text-[13px] text-[#b42318]">{errors.title.message}</p>}
      </div>
      <div className="mb-[10px]">
        <textarea className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[8px] focus:border-black focus:[outline:none] min-h-[70px] resize-y" placeholder="Write something..." {...register("content")} />
      </div>
      <div className="mb-[10px]">
        <input
          className="block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[8px] focus:border-black focus:[outline:none]"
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
        {errors.tags && <p className="mt-[5px] mr-0 mb-0 ml-0 text-[13px] text-[#b42318]">{errors.tags.message}</p>}
      </div>
      <div className="mb-[10px]">
        <label className="flex items-center gap-[6px] text-[13px] text-[#666]">
          <input type="checkbox" {...register("hidden")} />
          Hidden
        </label>
      </div>
      <div className="mt-[18px] flex flex-wrap gap-[10px] border-t border-[#eee] pt-[16px]">
        <button className="cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-white hover:bg-[#111] disabled:cursor-not-allowed disabled:border-[#a0a0a0] disabled:bg-[#a0a0a0]" type="submit" disabled={!isValid}>
          Add note
        </button>
        <button className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[14px] py-[6px] text-[#444] hover:border-[#aaa] hover:bg-[#f1f1f1]" type="button" onClick={() => reset()}>
          Clear
        </button>
        <button className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[14px] py-[6px] text-[#444] hover:border-[#aaa] hover:bg-[#f1f1f1]" type="button" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </div>
      {error && <p>{error}</p>}
    </form>
  )
}
