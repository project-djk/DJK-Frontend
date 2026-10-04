import { useQuery } from '@tanstack/react-query'
import { todosQueryOptions } from '@/api/todos'
import { useCounterStore } from '@/stores/useCounterStore'

export default function HomePage() {
  const count = useCounterStore((s) => s.count)
  const increase = useCounterStore((s) => s.increase)
  const reset = useCounterStore((s) => s.reset)
  const { data: todos, isPending, isError, error } = useQuery(todosQueryOptions)

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Zustand (클라이언트 상태)</h2>
        <div className="flex gap-2">
          <button
            onClick={increase}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            count: {count}
          </button>
          <button
            onClick={reset}
            className="rounded-lg border border-zinc-300 px-4 py-2 hover:bg-zinc-100"
          >
            reset
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">TanStack Query (서버 상태)</h2>
        {isPending ? (
          <p className="text-zinc-500">불러오는 중…</p>
        ) : isError ? (
          <p className="text-red-600">{error.message}</p>
        ) : (
          <ul className="space-y-1">
            {todos.map((todo) => (
              <li key={todo.id} className={todo.done ? 'text-zinc-400 line-through' : ''}>
                {todo.title}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
