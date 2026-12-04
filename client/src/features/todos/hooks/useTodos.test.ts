import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../../api/client'
import {
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from '../../../api/todos'
import type { Todo } from '../types'
import { useTodos } from './useTodos'

vi.mock('../../../api/todos')

const shopping: Todo = {
  id: 1,
  title: '장보기',
  completed: false,
  createdAt: '2026-12-04T10:00:00Z',
}
const workout: Todo = {
  id: 2,
  title: '운동',
  completed: true,
  createdAt: '2026-12-04T11:00:00Z',
}

async function renderLoaded() {
  const hook = renderHook(() => useTodos())
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false))
  return hook
}

describe('useTodos', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getTodos).mockResolvedValue([workout, shopping])
  })

  it('처음 렌더링하면 할 일 목록을 불러온다', async () => {
    const { result } = await renderLoaded()

    expect(result.current.todos).toEqual([workout, shopping])
    expect(result.current.error).toBeNull()
  })

  it('서버에 연결할 수 없으면 에러 메시지를 담는다', async () => {
    vi.mocked(getTodos).mockRejectedValue(
      new ApiError(0, '서버에 연결할 수 없습니다.'),
    )

    const { result } = await renderLoaded()

    expect(result.current.todos).toEqual([])
    expect(result.current.error).toBe('서버에 연결할 수 없습니다.')
  })

  it('addTodo는 서버가 돌려준 할 일을 목록 맨 앞에 추가한다', async () => {
    const created: Todo = {
      id: 3,
      title: '청소',
      completed: false,
      createdAt: '2026-12-04T12:00:00Z',
    }
    vi.mocked(createTodo).mockResolvedValue(created)
    const { result } = await renderLoaded()

    let succeeded = false
    await act(async () => {
      succeeded = await result.current.addTodo('청소')
    })

    expect(succeeded).toBe(true)
    expect(createTodo).toHaveBeenCalledWith('청소')
    expect(result.current.todos[0]).toEqual(created)
  })

  it('addTodo가 실패하면 false를 돌려주고 에러를 담는다', async () => {
    vi.mocked(createTodo).mockRejectedValue(
      new ApiError(0, '서버에 연결할 수 없습니다.'),
    )
    const { result } = await renderLoaded()

    let succeeded = true
    await act(async () => {
      succeeded = await result.current.addTodo('청소')
    })

    expect(succeeded).toBe(false)
    expect(result.current.error).toBe('서버에 연결할 수 없습니다.')
  })

  it('toggleTodo는 완료 상태를 반대로 바꿔 요청하고 응답으로 교체한다', async () => {
    vi.mocked(updateTodo).mockResolvedValue({ ...shopping, completed: true })
    const { result } = await renderLoaded()

    await act(() => result.current.toggleTodo(1))

    expect(updateTodo).toHaveBeenCalledWith(1, { completed: true })
    expect(result.current.todos.find((todo) => todo.id === 1)?.completed).toBe(
      true,
    )
  })

  it('toggleTodo가 404로 실패하면 에러를 담고 그 할 일을 목록에서 뺀다', async () => {
    vi.mocked(updateTodo).mockRejectedValue(
      new ApiError(404, '할 일을 찾을 수 없습니다. id=1'),
    )
    const { result } = await renderLoaded()

    await act(() => result.current.toggleTodo(1))

    expect(result.current.error).toBe('할 일을 찾을 수 없습니다. id=1')
    expect(result.current.todos).toEqual([workout])
  })

  it('removeTodo가 404로 실패하면 에러를 담고 그 할 일을 목록에서 뺀다', async () => {
    vi.mocked(deleteTodo).mockRejectedValue(
      new ApiError(404, '할 일을 찾을 수 없습니다. id=2'),
    )
    const { result } = await renderLoaded()

    await act(() => result.current.removeTodo(2))

    expect(result.current.error).toBe('할 일을 찾을 수 없습니다. id=2')
    expect(result.current.todos).toEqual([shopping])
  })

  it('toggleTodo가 404가 아닌 이유로 실패하면 목록은 그대로 둔다', async () => {
    vi.mocked(updateTodo).mockRejectedValue(
      new ApiError(0, '서버에 연결할 수 없습니다.'),
    )
    const { result } = await renderLoaded()

    await act(() => result.current.toggleTodo(1))

    expect(result.current.error).toBe('서버에 연결할 수 없습니다.')
    expect(result.current.todos).toEqual([workout, shopping])
  })

  it('removeTodo가 성공하면 목록에서 제거한다', async () => {
    vi.mocked(deleteTodo).mockResolvedValue(undefined)
    const { result } = await renderLoaded()

    await act(() => result.current.removeTodo(2))

    expect(deleteTodo).toHaveBeenCalledWith(2)
    expect(result.current.todos).toEqual([shopping])
  })

  it('같은 할 일의 완료 요청이 끝나기 전에 다시 누르면 무시한다', async () => {
    let finish: (todo: Todo) => void = () => {}
    vi.mocked(updateTodo).mockImplementation(
      () => new Promise<Todo>((resolve) => (finish = resolve)),
    )
    const { result } = await renderLoaded()

    await act(async () => {
      void result.current.toggleTodo(1)
      void result.current.toggleTodo(1)
      finish({ ...shopping, completed: true })
    })

    expect(updateTodo).toHaveBeenCalledTimes(1)
    expect(result.current.todos.find((todo) => todo.id === 1)?.completed).toBe(
      true,
    )
  })

  it('같은 할 일의 삭제 요청이 끝나기 전에 다시 누르면 무시한다', async () => {
    let finish: () => void = () => {}
    vi.mocked(deleteTodo).mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    const { result } = await renderLoaded()

    await act(async () => {
      void result.current.removeTodo(2)
      void result.current.removeTodo(2)
      finish()
    })

    expect(deleteTodo).toHaveBeenCalledTimes(1)
  })

  it('요청이 진행 중인 할 일의 id를 pendingIds로 알려준다', async () => {
    let finish: (todo: Todo) => void = () => {}
    vi.mocked(updateTodo).mockImplementation(
      () => new Promise<Todo>((resolve) => (finish = resolve)),
    )
    const { result } = await renderLoaded()

    let request: Promise<void> = Promise.resolve()
    act(() => {
      request = result.current.toggleTodo(1)
    })
    expect(result.current.pendingIds.has(1)).toBe(true)

    await act(async () => {
      finish({ ...shopping, completed: true })
      await request
    })
    expect(result.current.pendingIds.has(1)).toBe(false)
  })
})
