import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../api.ts"
import { Link, Navigate, useNavigate } from "react-router"
import { useAuthStore } from "../stores/auth.state.ts"

type LoginFormValues = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { user, login } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = (data: LoginFormValues) => {
    setError(null)

    const values = {
      email: { eq: data.email },
      password: { eq: data.password },
    }
    const params = new URLSearchParams()
    params.set("_where", JSON.stringify(values))
    fetch(`${API_URL}/users?${params.toString()}`)
      .then((res) => res.json())
      .then(([user]) => {
        if (user) {
          login(user)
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
    <main className="mx-auto my-15 max-w-110 px-5 py-0">
      <h1 className="mt-0 mr-0 mb-5 ml-0 text-[32px] font-bold">Login</h1>
      <form className="rounded-[7px] border border-line bg-surface p-5" onSubmit={handleSubmit(handleLogin)}>
        <label className="mb-1.5 block text-muted" htmlFor="email">
          Email
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2.25 placeholder:text-muted focus:border-focus"
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true })}
        />
        <label className="mb-1.5 block text-muted" htmlFor="password">
          Password
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2.25 placeholder:text-muted focus:border-focus"
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true })}
        />
        {error && <p className="mt-0 mr-0 mb-3 ml-0 text-danger">{error}</p>}
        <button
          className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline mt-1 w-full enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid}
        >
          Login
        </button>
        <p className="mt-5 mr-0 mb-0 ml-0 border-t border-line pt-4 text-center text-[13px] text-muted">
          Don't have an account?{" "}
          <Link className="text-action underline underline-offset-3 hover:text-action-hover" to="/register">
            Register
          </Link>
        </p>
      </form>
    </main>
  )
}
