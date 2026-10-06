import { Link } from 'react-router'
import { useAuthStore } from '@/stores/useAuthStore'

/** 앱 전체 공통 헤더. 유저 정보는 로그인 세션이 있을 때만 표시한다. */
export default function Header() {
  const user = useAuthStore((state) => (state.status === 'authenticated' ? state.user : null))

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
          {user && (
            <div className="flex items-center gap-2 rounded-full border border-zinc-200 py-1 pr-3 pl-1">
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-zinc-100 text-sm font-semibold"
              >
                {Array.from(user.nickname)[0]}
              </span>
              <span className="font-semibold">{user.nickname}</span>
            </div>
          )}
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
