import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router/dom"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import { AuthProvider } from "./hooks/useAuthContext"
import Layout from "./pages/Layout"
import styles from "./css/App.module.css"

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main className={styles.homePage}>
        <h1 className={styles.title}>Notes</h1>
        <p className={styles.homeText}>Place for your notes.</p>
        <Link className={styles.primaryLink} to="/login">Login</Link>
        <Link className={styles.primaryLink} to="/notes">Notes</Link>
      </main>
    ),
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: "/notes",
        element: <NotesPage />,
      },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
