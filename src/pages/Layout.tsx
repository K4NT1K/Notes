import { useAuthContext } from "../hooks/useAuthContext"
import { Link, Navigate, Outlet } from "react-router"

export default function Layout() {
    const { user, setUser } = useAuthContext()

    if (!user) {
        return <Navigate to="/login" />
    }

    return (
        <div>
            <header>
                <div className="mx-auto flex max-w-150 items-center justify-between gap-4 px-5 pt-7.5 pb-5">
                    <Link className="text-[32px] font-bold text-[#222] no-underline hover:text-[#666]" to="/">Notes</Link>
                    <button className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-3 py-1.5 text-[#444] hover:border-[#b42318] hover:bg-[#b42318] hover:text-white hover:transition-all hover:duration-200 hover:ease-[ease]" type="button" onClick={() => setUser(null)}>
                        Logout
                    </button>
                </div>
            </header>
            <Outlet />
        </div>
    )
}
