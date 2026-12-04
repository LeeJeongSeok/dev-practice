import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Todo } from '../types'
import { TodoItem } from './TodoItem'

const todo: Todo = {
  id: 7,
  title: '장보기',
  completed: false,
  createdAt: '2026-12-04T10:00:00Z',
}

describe('TodoItem', () => {
  it('체크박스를 누르면 onToggle에 id를 전달한다', async () => {
    const onToggle = vi.fn()
    render(
      <TodoItem
        todo={todo}
        isPending={false}
        onToggle={onToggle}
        onRemove={vi.fn()}
      />,
    )

    await userEvent.click(screen.getByRole('checkbox', { name: '장보기' }))

    expect(onToggle).toHaveBeenCalledWith(7)
  })

  it('삭제 버튼을 누르면 onRemove에 id를 전달한다', async () => {
    const onRemove = vi.fn()
    render(
      <TodoItem
        todo={todo}
        isPending={false}
        onToggle={vi.fn()}
        onRemove={onRemove}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: '장보기 삭제' }))

    expect(onRemove).toHaveBeenCalledWith(7)
  })

  it('완료된 할 일은 체크된 상태로 보인다', () => {
    render(
      <TodoItem
        todo={{ ...todo, completed: true }}
        isPending={false}
        onToggle={vi.fn()}
        onRemove={vi.fn()}
      />,
    )

    expect(screen.getByRole('checkbox', { name: '장보기' })).toBeChecked()
  })

  it('요청이 진행 중이면 체크박스와 삭제 버튼을 비활성화한다', () => {
    render(
      <TodoItem todo={todo} isPending onToggle={vi.fn()} onRemove={vi.fn()} />,
    )

    expect(screen.getByRole('checkbox', { name: '장보기' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '장보기 삭제' })).toBeDisabled()
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-busy', 'true')
  })
})
