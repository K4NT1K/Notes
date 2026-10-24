import { useForm } from "react-hook-form"
import { useState } from "react"
import { API_URL } from "../config.ts"
import { useNavigate } from "react-router"
import { useAuthContext } from "../hooks/useAuthContext.tsx"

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
    <main className="mx-auto my-[60px] max-w-[440px] px-[20px] py-0">
      <h1 className="mt-0 mr-0 mb-[20px] ml-0 text-[32px] font-bold">Register</h1>
      <form className="rounded-[7px] border border-[#e1e1e1] bg-white p-[20px]" onSubmit={handleSubmit(handleRegister)}>
        <label className="mb-[6px] block text-[#666]" htmlFor="email">
          Email
        </label>
        <input
          className="mb-[16px] block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[9px] focus:border-black focus:[outline:none]"
          id="email"
          type="email"
          placeholder="Email"
          {...register("email", { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })}
        />
        <label className="mb-[6px] block text-[#666]" htmlFor="password">
          Password
        </label>
        <input
          className="mb-[16px] block box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[9px] focus:border-black focus:[outline:none]"
          id="password"
          type="password"
          placeholder="Password"
          {...register("password", { required: true, minLength: 4 })}
        />
        {error && <p className="mt-0 mr-0 mb-[12px] ml-0 text-[#b42318]">{error}</p>}
        <div className="mt-[20px] flex flex-wrap gap-[10px]">
          <button
            className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111] disabled:cursor-not-allowed disabled:border-[#a0a0a0] disabled:bg-[#a0a0a0]"
            type="submit"
            disabled={!isValid}
          >
            Register
          </button>
          <button
            className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[14px] py-[6px] text-[12px] text-[#444] hover:border-[#aaa] hover:bg-[#f1f1f1]"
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
