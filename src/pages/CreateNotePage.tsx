import { useForm, type SubmitHandler } from "react-hook-form"
import { useNavigate } from "react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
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
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateNoteFormValues>({
    mode: "onChange",
  })

  const createMutation = useMutation({
    mutationFn: async (values: CreateNoteFormValues) => {
      if (!user) {
        throw new Error("Sign in to create a note")
      }

      const authorId = user.id
      const tags = values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
      const note = mapNoteToDTO({
        authorId,
        title: values.title.trim(),
        content: values.content.trim(),
        createdAt: new Date(),
        hidden: values.hidden,
        tags,
      })

      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      })

      if (!res.ok) {
        throw new Error(`Could not create note (${res.status})`)
      }

      return authorId
    },
    onSuccess: (authorId) => queryClient.invalidateQueries({ queryKey: ["notes", authorId] }),
  })

  const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (values) => {
    if (createMutation.isPending) return

    createMutation.mutate(values, {
      onSuccess: () => navigate("/notes"),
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
          className="cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-white enabled:hover:bg-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid || createMutation.isPending}
        >
          {createMutation.isPending ? "Creating..." : "Add note"}
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] enabled:hover:border-[#aaa] enabled:hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={createMutation.isPending}
          onClick={() => {
            reset()
            createMutation.reset()
          }}
        >
          Clear
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[#444] enabled:hover:border-[#aaa] enabled:hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={createMutation.isPending}
          onClick={() => navigate(-1)}
        >
          Cancel
        </button>
      </div>
      {createMutation.error && (
        <p className="mt-2.5 text-[13px] text-[#b42318]" role="alert">
          {createMutation.error.message}
        </p>
      )}
    </form>
  )
}
