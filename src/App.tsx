import { createBrowserRouter, Link } from "react-router"
import { RouterProvider } from "react-router"
import LoginPage from "./pages/LoginPage"
import NotesPage from "./pages/NotesPage"
import Layout from "./pages/Layout"
import CreateNotePage from "./pages/CreateNotePage"
import NotFound from "./pages/NotFound"
import RegisterPage from "./pages/RegisterPage.tsx"
import EditNotePage from "./pages/EditNotePage.tsx"
import NotePage from "./pages/NotePage.tsx"
import ToastViewport from "./components/ToastViewport.tsx"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

const queryClient = new QueryClient()

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <main className="mx-auto my-15 max-w-110 px-5 py-0">
        <h1 className="mt-0 mr-0 mb-5 ml-0 text-[32px] font-bold">Notes</h1>
        <div className="rounded-[7px] border border-line bg-surface p-5">
          <p className="mt-0 mr-0 mb-5 ml-0 text-[16px] text-muted">Place for your notes.</p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline hover:bg-action-hover"
              to="/notes"
            >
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
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ToastViewport />
    </QueryClientProvider>
  )
}
