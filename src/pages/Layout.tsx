import { useAuthContext } from "../hooks/useAuthContext"
import { Link, Navigate, Outlet } from "react-router"
import styles from "../css/App.module.css"

export default function Layout() {
    const { user, setUser } = useAuthContext()

    if (!user) {
        return <Navigate to="/login" />
    }

    return (
        <div>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <Link className={styles.headerLink} to="/">Notes</Link>
                    <button className={styles.logoutButton} type="button" onClick={() => setUser(null)}>
                        Logout
                    </button>
                </div>
            </header>
            <Outlet />
        </div>
    )
}
