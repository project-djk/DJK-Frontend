import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없습니다</h1>
      <Link to="/" className="text-blue-600 hover:underline">홈으로</Link>
    </div>
  )
}
