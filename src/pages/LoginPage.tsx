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
  const [ error, setError ] = useState<string | null>(null)

  const { register, handleSubmit, formState: { isValid } } = useForm<LoginFormValues>({
    mode: "onChange",
  })

  const handleLogin = (data: LoginFormValues) => {
    setError(null)

    const values = {
      email: { eq: data.email },
      password: { eq: data.password }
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
    <main className="mx-auto my-[60px] max-w-[440px] px-[20px] py-0">
      <h1 className="mt-0 mr-0 mb-[20px] ml-0 text-[32px] font-bold">Login</h1>
      <form className="rounded-[7px] border border-[#e1e1e1] bg-white p-[20px]" onSubmit={handleSubmit(handleLogin)}>
        <label className="mb-[6px] block text-[#666]" htmlFor="email">Email</label>
        <input className="mb-[16px] block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[9px] focus:border-black focus:[outline:none]" id="email" type="email" placeholder="Email" {...register("email", { required: true })} />
        <label className="mb-[6px] block text-[#666]" htmlFor="password">Password</label>
        <input className="mb-[16px] block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[9px] focus:border-black focus:[outline:none]" id="password" type="password" placeholder="Password" {...register("password", { required: true })} />
        {error && <p className="mt-0 mr-0 mb-[12px] ml-0 text-[#b42318]">{error}</p>}
        <button className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111] disabled:cursor-not-allowed disabled:border-[#a0a0a0] disabled:bg-[#a0a0a0] mt-[4px] w-full" type="submit" disabled={!isValid}>Login</button>
        <p className="mt-[20px] mr-0 mb-0 ml-0 border-t border-[#eee] pt-[16px] text-center text-[13px] text-[#666]">
          Don't have an account? <Link className="text-[#333] underline underline-offset-[3px] hover:text-black" to="/register">Register</Link>
        </p>
      </form>
    </main>
  )
}
