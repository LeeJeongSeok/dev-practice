import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TodoList } from './TodoList'

describe('TodoList', () => {
  it('할 일이 없으면 안내 문구를 보여준다', () => {
    render(
      <TodoList
        todos={[]}
        pendingIds={new Set()}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />,
    )

    expect(screen.getByText('할 일이 없습니다.')).toBeInTheDocument()
  })

  it('할 일마다 항목을 하나씩 보여준다', () => {
    const todos = [
      {
        id: 1,
        title: 'A',
        completed: false,
        createdAt: '2026-12-04T10:00:00Z',
      },
      { id: 2, title: 'B', completed: true, createdAt: '2026-12-04T11:00:00Z' },
    ]
    render(
      <TodoList
        todos={todos}
        pendingIds={new Set()}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('요청 중인 할 일만 비활성화한다', () => {
    const todos = [
      {
        id: 1,
        title: 'A',
        completed: false,
        createdAt: '2026-12-04T10:00:00Z',
      },
      {
        id: 2,
        title: 'B',
        completed: false,
        createdAt: '2026-12-04T11:00:00Z',
      },
    ]
    render(
      <TodoList
        todos={todos}
        pendingIds={new Set([2])}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />,
    )

    expect(screen.getByRole('checkbox', { name: 'A' })).toBeEnabled()
    expect(screen.getByRole('checkbox', { name: 'B' })).toBeDisabled()
  })
})
