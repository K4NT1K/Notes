import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router"
import { AuthProvider } from "./hooks/useAuthContext"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import Layout from "./pages/Layout"
import CreateNotePage from "./pages/CreateNotePage"
import NotFound from "./pages/NotFound"
import RegisterPage from "./pages/RegisterPage.tsx"
import EditNotePage from "./pages/EditNotePage.tsx"
import NotePage from "./pages/NotePage.tsx"

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main className="mx-auto my-[60px] max-w-[440px] px-[20px] py-0">
        <h1 className="mt-0 mr-0 mb-[20px] ml-0 text-[32px] font-bold">Notes</h1>
        <div className="rounded-[7px] border border-[#e1e1e1] bg-white p-[20px]">
          <p className="mt-0 mr-0 mb-[20px] ml-0 text-[16px] text-[#666]">Place for your notes.</p>
          <div className="flex flex-wrap gap-[10px]">
            <Link className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111]" to="/notes">
              Notes
            </Link>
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
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: "/notes",
        element: <NotesPage />,
      },
      {
       path: "/notes/:id",
       element: <NotePage />,
      },
      {
        path: "/notes/create",
        element: <CreateNotePage />,
      },
      {
        path: "/notes/:id/edit",
        element: <EditNotePage />,
      }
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
