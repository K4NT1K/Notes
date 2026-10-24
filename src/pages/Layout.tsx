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
                <div className="mx-auto flex max-w-[600px] items-center justify-between gap-[16px] px-[20px] pt-[30px] pb-[20px]">
                    <Link className="text-[32px] font-bold text-[#222] no-underline hover:text-[#666]" to="/">Notes</Link>
                    <button className="cursor-pointer rounded-[5px] border border-[#ddd] bg-white px-[12px] py-[6px] text-[#444] hover:border-[#b42318] hover:bg-[#b42318] hover:text-white hover:transition-all hover:duration-[200ms] hover:ease-[ease]" type="button" onClick={() => setUser(null)}>
                        Logout
                    </button>
                </div>
            </header>
            <Outlet />
        </div>
    )
}
