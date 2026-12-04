import { useForm } from "react-hook-form"
import { useMutation } from "@tanstack/react-query"
import { API_URL } from "../api.ts"
import { useNavigate } from "react-router"
import { useAuthStore } from "../stores/auth.state.ts"
import type { User } from "../types.ts"

type RegisterFormValues = {
  email: string
  password: string
}

async function registerUser(values: RegisterFormValues): Promise<User> {
  const params = new URLSearchParams({ email: values.email })
  const existing = await fetch(`${API_URL}/users?${params}`)
  if (!existing.ok) throw new Error("Failed to check if user exists")

  const users: User[] = await existing.json()
  if (users.length > 0) throw new Error("User already exists")

  const res = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  })
  if (!res.ok) throw new Error("Failed to register user")

  const user: User | null = await res.json()
  if (!user) throw new Error("Registration did not return a user")
  return user
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const setUser = useAuthStore((state) => state.login)
  const registration = useMutation({ mutationFn: registerUser, gcTime: 0 })

  const {
    register,
    handleSubmit,
    formState: { isValid },
  } = useForm<RegisterFormValues>({
    mode: "onChange",
  })

  const handleRegister = (values: RegisterFormValues) => {
    if (registration.isPending) return

    registration.mutate(values, {
      onSuccess: (user) => {
        setUser(user)
        navigate("/notes")
      },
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
        {registration.error && (
          <p className="mt-0 mr-0 mb-3 ml-0 text-danger" role="alert">
            {registration.error.message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
            type="submit"
            disabled={!isValid || registration.isPending}
          >
            {registration.isPending ? "Registering..." : "Register"}
          </button>
          <button
            className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3.5 py-1.5 text-[12px] text-ink enabled:hover:border-focus enabled:hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            disabled={registration.isPending}
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  )
}
