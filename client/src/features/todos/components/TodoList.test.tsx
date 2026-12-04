import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TodoList } from './TodoList'

describe('TodoList', () => {
  it('할 일이 없으면 안내 문구를 보여준다', () => {
    render(<TodoList todos={[]} onToggle={vi.fn()} onRemove={vi.fn()} />)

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
    render(<TodoList todos={todos} onToggle={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
