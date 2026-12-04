import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getTodos } from './api/todos'
import App from './App'

vi.mock('./api/todos')

describe('App', () => {
  beforeEach(() => {
    vi.mocked(getTodos).mockResolvedValue([
      {
        id: 1,
        title: '장보기',
        completed: false,
        createdAt: '2026-12-04T10:00:00Z',
      },
      {
        id: 2,
        title: '운동',
        completed: true,
        createdAt: '2026-12-04T11:00:00Z',
      },
    ])
  })

  it('완료 필터를 누르면 완료된 할 일만 보인다', async () => {
    render(<App />)
    await screen.findByText('장보기')

    await userEvent.click(screen.getByRole('button', { name: '완료' }))

    expect(screen.getByText('운동')).toBeInTheDocument()
    expect(screen.queryByText('장보기')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '완료' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('남은 할 일 개수를 보여준다', async () => {
    render(<App />)

    expect(await screen.findByText('남은 할 일 1개')).toBeInTheDocument()
  })
})
