import type { Todo } from '../features/todos/types'
import { request } from './client'

export type TodoChanges = {
  title?: string
  completed?: boolean
}

export function getTodos(): Promise<Todo[]> {
  return request<Todo[]>('/api/todos')
}

export function createTodo(title: string): Promise<Todo> {
  return request<Todo>('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title }),
  })
}

export function updateTodo(id: number, changes: TodoChanges): Promise<Todo> {
  return request<Todo>(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
}

export function deleteTodo(id: number): Promise<void> {
  return request<void>(`/api/todos/${id}`, { method: 'DELETE' })
}
