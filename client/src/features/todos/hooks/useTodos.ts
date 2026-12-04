import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../../../api/client'
import {
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from '../../../api/todos'
import type { Todo } from '../types'

function toMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  return '알 수 없는 오류가 발생했습니다.'
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // 요청이 진행 중인 할 일 id. 렌더링과 무관하게 즉시 확인해야 해서 ref로 둔다.
  const pendingIdsRef = useRef(new Set<number>())
  // 화면 표시용 복사본 (요청 중인 항목을 비활성화하는 데 쓴다)
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set())

  useEffect(() => {
    let ignore = false

    getTodos()
      .then((loaded) => {
        if (!ignore) setTodos(loaded)
      })
      .catch((e: unknown) => {
        if (!ignore) setError(toMessage(e))
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  /** 추가에 성공하면 true, 실패하면 false를 돌려준다. */
  async function addTodo(title: string): Promise<boolean> {
    setError(null)
    try {
      const created = await createTodo(title)
      setTodos((current) => [created, ...current])
      return true
    } catch (e) {
      setError(toMessage(e))
      return false
    }
  }

  /** 같은 할 일에 대한 요청이 진행 중이면 새 요청을 무시한다. */
  async function runExclusive(id: number, action: () => Promise<void>) {
    const pendingIds = pendingIdsRef.current
    if (pendingIds.has(id)) return

    pendingIds.add(id)
    setPendingIds(new Set(pendingIds))
    setError(null)
    try {
      await action()
    } catch (e) {
      setError(toMessage(e))
      // 다른 곳에서 이미 삭제된 할 일이면 화면에서도 뺀다.
      if (e instanceof ApiError && e.status === 404) {
        setTodos((current) => current.filter((todo) => todo.id !== id))
      }
    } finally {
      pendingIds.delete(id)
      setPendingIds(new Set(pendingIds))
    }
  }

  async function toggleTodo(id: number): Promise<void> {
    const target = todos.find((todo) => todo.id === id)
    if (!target) return

    await runExclusive(id, async () => {
      const updated = await updateTodo(id, { completed: !target.completed })
      setTodos((current) =>
        current.map((todo) => (todo.id === id ? updated : todo)),
      )
    })
  }

  async function removeTodo(id: number): Promise<void> {
    await runExclusive(id, async () => {
      await deleteTodo(id)
      setTodos((current) => current.filter((todo) => todo.id !== id))
    })
  }

  return {
    todos,
    pendingIds,
    isLoading,
    error,
    addTodo,
    toggleTodo,
    removeTodo,
  }
}
