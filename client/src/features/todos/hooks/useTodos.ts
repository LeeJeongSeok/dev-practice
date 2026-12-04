import { useEffect, useState } from 'react'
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

  async function toggleTodo(id: number): Promise<void> {
    const target = todos.find((todo) => todo.id === id)
    if (!target) return

    setError(null)
    try {
      const updated = await updateTodo(id, { completed: !target.completed })
      setTodos((current) =>
        current.map((todo) => (todo.id === id ? updated : todo)),
      )
    } catch (e) {
      setError(toMessage(e))
    }
  }

  async function removeTodo(id: number): Promise<void> {
    setError(null)
    try {
      await deleteTodo(id)
      setTodos((current) => current.filter((todo) => todo.id !== id))
    } catch (e) {
      setError(toMessage(e))
    }
  }

  return { todos, isLoading, error, addTodo, toggleTodo, removeTodo }
}
