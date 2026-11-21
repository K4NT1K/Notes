import { useForm } from "react-hook-form"
import { useMutation } from "@tanstack/react-query"
import { API_URL } from "../api.ts"
import { Link, Navigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"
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
  const { user, setUser } = useAuthContext()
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
      <form className="rounded-[7px] border border-[#e1e1e1] bg-white p-5" onSubmit={handleSubmit(handleLogin)}>
        <label className="mb-1.5 block text-[#666]" htmlFor="email">
          Email
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2.25 focus:outline-none"
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true })}
        />
        <label className="mb-1.5 block text-[#666]" htmlFor="password">
          Password
        </label>
        <input
          className="mb-4 block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-2.5 py-2.25 focus:outline-none"
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true })}
        />
        {login.error && (
          <p className="mt-0 mr-0 mb-3 ml-0 text-[#b42318]" role="alert">
            {login.error.message}
          </p>
        )}
        <button
          className="mt-1 inline-block w-full cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline enabled:hover:bg-[#111] disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={!isValid || login.isPending}
        >
          {login.isPending ? "Logging in..." : "Login"}
        </button>
        <p className="mt-5 mr-0 mb-0 ml-0 border-t border-[#eee] pt-4 text-center text-[13px] text-[#666]">
          Don't have an account?{" "}
          <Link className="text-[#333] underline underline-offset-3 hover:text-black" to="/register">
            Register
          </Link>
        </p>
      </form>
    </main>
  )
}
