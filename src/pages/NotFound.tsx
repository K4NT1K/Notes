import { Link } from "react-router"

export default function NotFound() {
    return (
        <main className="flex min-h-screen box-border items-center justify-center p-[20px] text-center">
            <div className="max-w-[720px]">
                <h1 className="mt-0 mr-0 mb-[20px] ml-0 text-[32px] font-bold">The page you requested cannot be found.</h1>
                <p className="mt-0 mr-0 mb-[20px] ml-0 text-[16px] text-[#666]">The URL may be misspelled or the page you're looking for is no longer available.</p>
                <Link className="inline-block cursor-pointer rounded-[5px] border border-[#333] bg-[#333] px-[14px] py-[6px] text-[12px] text-white no-underline hover:bg-[#111]" to="/">Home</Link>
            </div>
        </main>
    )
}
