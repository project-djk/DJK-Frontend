import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { queryClient } from '@/app/queryClient'
import { router } from '@/app/router'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './index.css'

/** 개발 서버 + VITE_API_MOCKING=true일 때만 MSW를 켠다. 프로덕션 빌드에서는 import 자체가 제거된다. */
async function enableMocking() {
  if (!import.meta.env.DEV || import.meta.env.VITE_API_MOCKING !== 'true') return
  const { network } = await import('virtual:msw')
  const { handlers } = await import('@/mocks/handlers')
  network.configure({ handlers, onUnhandledFrame: 'bypass' })
  await network.enable()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <ReactQueryDevtools />
      </QueryClientProvider>
    </StrictMode>,
  )
})
