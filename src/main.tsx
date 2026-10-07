import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { sessionManager } from '@/api/auth/session'
import { queryClient } from '@/app/queryClient'
import { router } from '@/app/router'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './index.css'

void sessionManager.restore()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
)
