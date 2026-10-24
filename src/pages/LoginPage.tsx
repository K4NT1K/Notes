import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../config.ts"
import { Navigate, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
import styles from "../css/App.module.css"

type LoginFormValues = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { user, setUser } = useAuthContext()
  const [ error, setError ] = useState<string | null>(null)

  const { register, handleSubmit, formState: { isValid } } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = (data: LoginFormValues) => {
    setError(null)

    const params = new URLSearchParams()
    params.set("email", data.email)
    params.set("password", data.password)
    fetch(`${API_URL}/users?${params.toString()}`)
    .then(res => res.json())
    .then(([user]) => {
        if (user) {
            setUser(user)
            navigate("/notes")
        } else {
          setError("user was not found")
        }
    })
  }

  if (user) {
    return <Navigate to={"/notes"} />
  }

  return (
    <main className={styles.loginPage}>
      <h1 className={styles.title}>Login</h1>
      <form className={styles.loginForm} onSubmit={handleSubmit(handleLogin)}>
        <label className={styles.formLabel} htmlFor="email">Email</label>
        <input className={styles.formInput} id="email" type="email" placeholder="Email" {...register("email", { required: true })} />
        <label className={styles.formLabel} htmlFor="password">Password</label>
        <input className={styles.formInput} id="password" type="password" placeholder="Password" {...register("password", { required: true })} />
        {error && <p className={styles.formError}>{error}</p>}
        <button className={styles.primaryButton} type="submit" disabled={!isValid}>Login</button>
        <button className={styles.primaryButton} type="button" onClick={() => navigate("/register")}>Register</button>
      </form>
    </main>
  )
}
