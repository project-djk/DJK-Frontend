import { queryOptions } from '@tanstack/react-query'

export interface Todo {
  id: number
  title: string
  done: boolean
}

// 예시용 가짜 API. 실제 API가 준비되면 fetch 호출로 교체
async function fetchTodos(): Promise<Todo[]> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return [
    { id: 1, title: '프로젝트 셋업', done: true },
    { id: 2, title: '라우트 설계', done: false },
    { id: 3, title: 'API 연동', done: false },
  ]
}

export const todosQueryOptions = queryOptions({
  queryKey: ['todos'],
  queryFn: fetchTodos,
})
