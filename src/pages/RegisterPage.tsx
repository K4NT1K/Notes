import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../config.ts"
import { useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import styles from "../css/App.module.css"

type RegisterFormValues = {
  email: string
  password: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthContext()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { isValid },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
  })

  const checkIfUserExists = async (email: string): Promise<boolean> => {
    const params = new URLSearchParams()
    params.set("email", email)

    try {
      const res = await fetch(`${API_URL}/users?${params.toString()}`)
      if (!res.ok) {
        throw new Error("Failed to check if user exists")
      }
      const users = await res.json()
      return users.length > 0
    } catch (error) {
      console.error("Error checking if user exists:", error)
      throw error
    }
  }

  const handleRegister = async (data: RegisterFormValues) => {
    setError(null)

    const isExist = await checkIfUserExists(data.email)
    if (isExist) {
      setError("User already exists")
      return
    }

    fetch(`${API_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to register user")
        }
        return res.json()
      })
      .then((user) => {
        if (user) {
          setUser(user)
          navigate("/notes")
        } else {
          setError("unexpected error occurred")
        }
      })
  }

  return (
    <main className={styles.loginPage}>
      <h1 className={styles.title}>Register</h1>
      <form className={styles.loginForm} onSubmit={handleSubmit(handleRegister)}>
        <label className={styles.formLabel} htmlFor="email">
          Email
        </label>
        <input
          className={styles.formInput}
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true, pattern: /^\s+@\s+.\s+$/ })}
        />
        <label className={styles.formLabel} htmlFor="password">
          Password
        </label>
        <input
          className={styles.formInput}
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true })}
        />
        {error && <p className={styles.formError}>{error}</p>}
        <div className={styles.formActions}>
          <button className={styles.primaryButton} type="submit" disabled={!isValid}>
            Register
          </button>
          <button className={styles.secondaryButton} type="button" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </main>
  )
}
