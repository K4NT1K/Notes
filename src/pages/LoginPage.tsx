import { useForm } from "react-hook-form"
import { useMutation } from "@tanstack/react-query"
import { API_URL } from "../api.ts"
import { Link, Navigate } from "react-router"
import { useAuthStore } from "../stores/auth.state.ts"
import type { User } from "../types.ts"

type LoginFormValues = {
  email: string
  password: string
}

async function loginUser(values: LoginFormValues): Promise<User> {
  const where = { email: { eq: values.email }, password: { eq: values.password } }
  const params = new URLSearchParams({ _where: JSON.stringify(where) })
  const res = await fetch(`${API_URL}/users?${params}`)
  if (!res.ok) throw new Error("Failed to log in")

  const [user]: User[] = await res.json()
  if (!user) throw new Error("Invalid email or password")
  return user
}

export default function LoginPage() {
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.login)
  const login = useMutation({ mutationFn: loginUser, gcTime: 0 })

  const {
    register,
    handleSubmit,
    formState: { isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = (values: LoginFormValues) => {
    if (login.isPending) return

    login.mutate(values, { onSuccess: setUser })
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
        {login.error && (
          <p className="mt-0 mr-0 mb-3 ml-0 text-danger" role="alert">
            {login.error.message}
          </p>
        )}
        <button
          className="mt-1 inline-block w-full cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline enabled:hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid || login.isPending}
        >
          {login.isPending ? "Logging in..." : "Login"}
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
