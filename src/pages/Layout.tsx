import { useAuthStore } from "../stores/auth.state.ts"
import { Link, Navigate, Outlet } from "react-router"
import ThemeToggle from "../components/ThemeToggle.tsx"

export default function Layout() {
  const { user, logout } = useAuthStore()

  if (!user) {
    return <Navigate to="/login" />
  }

  return (
    <div>
      <header>
        <div className="mx-auto flex max-w-150 flex-wrap items-center justify-between gap-4 px-5 pt-7.5 pb-5">
          <Link className="text-[32px] font-bold text-ink no-underline hover:text-muted" to="/">
            Notes
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <button
              className="cursor-pointer rounded-[5px] border border-line-strong bg-surface px-3 py-1.5 text-ink hover:border-danger hover:bg-danger hover:text-page hover:transition-all hover:duration-200 hover:ease-[ease]"
              type="button"
              onClick={() => logout()}
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
