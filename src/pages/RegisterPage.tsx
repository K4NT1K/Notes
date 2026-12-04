import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../api.ts"
import { useNavigate } from "react-router"
import { useAuthStore } from "../stores/auth.state.ts"

type RegisterFormValues = {
  email: string
  password: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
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
          login(user)
          navigate("/notes")
        } else {
          setError("unexpected error occurred")
        }
      })
  }

  return (
    <main className="mx-auto my-15 max-w-110 px-5 py-0">
      <h1 className="mt-0 mr-0 mb-5 ml-0 text-[32px] font-bold">Register</h1>
      <form className="rounded-[7px] border border-line bg-surface p-5" onSubmit={handleSubmit(handleRegister)}>
        <label className="mb-1.5 block text-muted" htmlFor="email">
          Email
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2.25 placeholder:text-muted focus:border-focus"
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })}
        />
        <label className="mb-1.5 block text-muted" htmlFor="password">
          Password
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-line-strong bg-surface px-2.5 py-2.25 placeholder:text-muted focus:border-focus"
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true, minLength: 4 })}
        />
        {error && <p className="mt-0 mr-0 mb-3 ml-0 text-danger">{error}</p>}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
            type="submit"
            disabled={!isValid}
          >
            Register
          </button>
          <button
            className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-[12px] text-ink hover:border-focus hover:bg-surface-hover"
            type="button"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  )
}
