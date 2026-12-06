import { Link } from 'react-router'

/** 앱 전체 공통 헤더 */
export default function Header() {
  return (
    <header className="h-20 border-b border-zinc-200 bg-white shadow-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo.png" alt="" className="size-8" />
          <span className="text-xl font-bold">Project: DJK</span>
        </Link>
        <Link to="/search" className="ml-8 font-semibold text-zinc-500 hover:text-zinc-900">
          상세검색
        </Link>

        <div className="ml-auto flex items-center gap-10">
          <Link to="/about" className="flex items-center gap-2 font-semibold">
            About Us
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  )
}
