import { useForm, type SubmitHandler } from "react-hook-form"
import { useNavigate } from "react-router"
import { useAuthStore } from "../stores/auth.state.ts"
import { useNoteMutation } from "../hooks/useNoteMutation.ts"
import NoteCard from "../components/NoteCard.tsx"

type CreateNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function CreateNotePage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const createMutation = useNoteMutation(user?.id)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateNoteFormValues>({
    mode: "onChange",
  })

  const handleFormSubmit: SubmitHandler<CreateNoteFormValues> = (values) => {
    if (!user || createMutation.isPending) return

    createMutation.mutate(
      {
        kind: "create",
        note: {
          id: `pending:${crypto.randomUUID()}`,
          authorId: user.id,
          title: values.title.trim(),
          content: values.content.trim(),
          createdAt: new Date(),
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

  const pendingChange = createMutation.isPending ? createMutation.variables : undefined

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
      <div className="mt-4.5 flex flex-wrap gap-2.5 border-t border-line pt-4">
        <button
          className="cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-on-action enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid || createMutation.isPending}
        >
          {createMutation.isPending ? "Creating..." : "Add note"}
        </button>
        <button
          className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-ink enabled:hover:border-focus enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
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
          className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-ink enabled:hover:border-focus enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="button"
          disabled={createMutation.isPending}
          onClick={() => navigate(-1)}
        >
          Cancel
        </button>
      </div>
      {pendingChange?.kind === "create" && <NoteCard note={pendingChange.note} pending />}
      {createMutation.error && (
        <p className="mt-2.5 text-[13px] text-danger" role="alert">
          {createMutation.error.message}
        </p>
      )}
    </form>
  )
}
