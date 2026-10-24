import type { Note } from "../types.ts"
import styles from "../css/CreateNotePage.module.css"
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
    <form className={styles.form} onSubmit={handleSubmit(handleFormSubmit)}>
      <div className={styles.field}>
        <input
          className={styles.input}
          type="text"
          placeholder="Title"
          {...register("title", {
            validate: (value) => {
              return value.trim().length > 0 ? true : "Title is required"
            },
          })}
        />
        {errors.title && <p className={styles.error}>{errors.title.message}</p>}
      </div>
      <div className={styles.field}>
        <textarea className={styles.textarea} placeholder="Write something..." {...register("content")} />
      </div>
      <div className={styles.field}>
        <input
          className={styles.input}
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
        {errors.tags && <p className={styles.error}>{errors.tags.message}</p>}
      </div>
      <div className={styles.field}>
        <label className={styles.checkbox}>
          <input type="checkbox" {...register("hidden")} />
          Hidden
        </label>
      </div>
      <div className={styles.actions}>
        <button className={styles.submitButton} type="submit" disabled={!isValid}>
          Add note
        </button>
        <button className={styles.secondaryButton} type="button" onClick={() => reset()}>
          Clear
        </button>
        <button className={styles.secondaryButton} type="button" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </div>
      {error && <p>{error}</p>}
    </form>
  )
}
