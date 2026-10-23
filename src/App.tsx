import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router"
import { AuthProvider } from "./hooks/useAuthContext"
import styles from "./css/App.module.css"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import Layout from "./pages/Layout"
import NotFound from "./pages/NotFound"

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main className={styles.homePage}>
        <h1 className={styles.title}>Notes</h1>
        <div className={styles.homeCard}>
          <p className={styles.homeText}>Place for your notes.</p>
          <div className={styles.homeActions}>
            <Link className={styles.primaryLink} to="/notes">Notes</Link>
          </div>
        </div>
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
  {
    path: "*",
    element: <NotFound />,
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
