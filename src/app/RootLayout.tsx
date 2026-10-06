import { Outlet } from 'react-router'
import Header from '@/components/Header'

export default function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-zinc-900">
      <Header />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
