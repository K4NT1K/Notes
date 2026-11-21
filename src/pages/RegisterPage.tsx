import { useForm } from "react-hook-form"
import { useMutation } from "@tanstack/react-query"
import { API_URL } from "../api.ts"
import { useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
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
  const { setUser } = useAuthContext()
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
      <form className="rounded-[7px] border border-[#e1e1e1] bg-white p-5" onSubmit={handleSubmit(handleRegister)}>
        <label className="mb-1.5 block text-[#666]" htmlFor="email">
          Email
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2.25 focus:border-[#888] focus:outline-none"
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })}
        />
        <label className="mb-1.5 block text-[#666]" htmlFor="password">
          Password
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2.25 focus:border-[#888] focus:outline-none"
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true, minLength: 4 })}
        />
        {registration.error && (
          <p className="mt-0 mr-0 mb-3 ml-0 text-[#b42318]" role="alert">
            {registration.error.message}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline hover:bg-[#111] disabled:cursor-not-allowed disabled:bg-[#a0a0a0]"
            type="submit"
            disabled={!isValid || registration.isPending}
          >
            {registration.isPending ? "Registering..." : "Register"}
          </button>
          <button
            className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3.5 py-1.5 text-[12px] text-[#444] enabled:hover:border-[#aaa] enabled:hover:bg-[#f1f1f1] disabled:cursor-not-allowed disabled:opacity-50"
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
