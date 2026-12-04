import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTodo, deleteTodo, getTodos, updateTodo } from './todos'

const todo = {
  id: 1,
  title: '장보기',
  completed: false,
  createdAt: '2026-12-04T10:00:00Z',
}

describe('todos API', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(todo), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function lastCall() {
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      RequestInit | undefined,
    ]
    return { url, method: init?.method ?? 'GET', body: init?.body }
  }

  it('getTodos는 GET /api/todos를 호출한다', async () => {
    await getTodos()

    expect(lastCall()).toMatchObject({
      url: 'http://localhost:8080/api/todos',
      method: 'GET',
    })
  })

  it('createTodo는 제목을 담아 POST /api/todos를 호출한다', async () => {
    await createTodo('장보기')

    expect(lastCall()).toEqual({
      url: 'http://localhost:8080/api/todos',
      method: 'POST',
      body: JSON.stringify({ title: '장보기' }),
    })
  })

  it('updateTodo는 바꿀 필드만 담아 PATCH /api/todos/{id}를 호출한다', async () => {
    await updateTodo(1, { completed: true })

    expect(lastCall()).toEqual({
      url: 'http://localhost:8080/api/todos/1',
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    })
  })

  it('deleteTodo는 DELETE /api/todos/{id}를 호출한다', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await deleteTodo(1)

    expect(lastCall()).toMatchObject({
      url: 'http://localhost:8080/api/todos/1',
      method: 'DELETE',
    })
  })
})
