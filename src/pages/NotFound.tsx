import { Link } from "react-router"

export default function NotFound() {
  return (
    <main className="flex min-h-screen box-border items-center justify-center p-5 text-center">
      <div className="max-w-180">
        <h1 className="mt-0 mr-0 mb-5 ml-0 text-[32px] font-bold">The page you requested cannot be found.</h1>
        <p className="mt-0 mr-0 mb-5 ml-0 text-[16px] text-muted">
          The URL may be misspelled or the page you're looking for is no longer available.
        </p>
        <Link
          className="inline-block cursor-pointer rounded-[5px] border border-action bg-action px-3.5 py-1.5 text-[12px] text-on-action no-underline hover:bg-action-hover"
          to="/"
        >
          Home
        </Link>
      </div>
    </main>
  )
}
