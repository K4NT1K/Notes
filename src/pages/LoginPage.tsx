import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../config.ts"
import { Link, Navigate, useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"

type LoginFormValues = {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { user, setUser } = useAuthContext()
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
        {error && <p className="mt-0 mr-0 mb-3 ml-0 text-[#b42318]">{error}</p>}
        <button
          className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-3.5 py-1.5 text-[12px] text-white no-underline hover:bg-[#111] mt-1 w-full"
          type="submit"
          disabled={!isValid}
        >
          Login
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
