import { createBrowserRouter } from 'react-router'
import RootLayout from '@/app/RootLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      // lazy 라우트: 페이지 파일에서 `export function Component()`로 내보내면 별도 청크로 분리됨
      { path: 'search', lazy: () => import('@/pages/SearchPage') },
      { path: 'keywords/:keywordId', lazy: () => import('@/pages/KeywordDetailPage') },
      { path: 'about', lazy: () => import('@/pages/AboutPage') },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
