import { useNavigate, useParams } from "react-router"
import styles from "../css/CreateNotePage.module.css"
import { useEffect, useState } from "react"
import { type SubmitHandler, useForm } from "react-hook-form"
import type { Note, NoteDTO } from "../types.ts"
import { API_URL } from "../config.ts"
import { mapNoteFromDTO } from "../utils.ts"
import { useAuthContext } from "../hooks/useAuthContext.tsx"

type EditNoteFormValues = {
  title: string
  content: string
  hidden: boolean
  tags: string
}

export default function EditNotePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const [error, setError] = useState<string | null>(null)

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
    fetch(`${API_URL}/notes/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch note: ${res.status}`)
        return res.json()
      })
      .then((data: NoteDTO) => {
        const note = mapNoteFromDTO(data)

        if (note.authorId !== user!.id) {
          throw new Error("You cannot edit this note")
        }

        reset({
          title: note.title,
          content: note.content,
          hidden: note.hidden,
          tags: note.tags.join(", "),
        })
      })
      .catch((err) => {
        console.error(err)
        setError("Could not fetch note")
      })
  }, [id, user!.id, reset])

  const handleEditNote = (note: Pick<Note, "title" | "content" | "hidden" | "tags">) => {
    if (!id) {
      setError("Note ID is missing")
      return
    }

    setError(null)

    return fetch(`${API_URL}/notes/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: note.title,
        content: note.content,
        hidden: note.hidden,
        tags: note.tags.length > 0
          ? `,${note.tags.join(",")},`
          : "",
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to create note: ${res.status}`)
        navigate("/notes")
      })
      .then(() => navigate("/notes"))
      .catch((err) => {
        console.error(err)
        setError("Could not create note")
      })
  }

  const handleFormSubmit: SubmitHandler<EditNoteFormValues> = (data) => {
    handleEditNote({
      title: data.title.trim(),
      content: data.content.trim(),
      hidden: data.hidden,
      tags: data.tags
        .split(",")
        .map((tag: string) => tag.trim())
        .filter((tag: string) => !!tag),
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
          Save
        </button>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={() => reset({title: "", content: "", hidden: false, tags: ""})}
        >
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
