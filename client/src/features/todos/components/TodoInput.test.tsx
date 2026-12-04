import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TodoInput } from './TodoInput'

describe('TodoInput', () => {
  it('제목을 입력하고 Enter를 누르면 onAdd를 호출하고 입력창을 비운다', async () => {
    const onAdd = vi.fn().mockResolvedValue(true)
    render(<TodoInput onAdd={onAdd} />)
    const input = screen.getByRole('textbox', { name: '할 일' })

    await userEvent.type(input, '장보기{Enter}')

    expect(onAdd).toHaveBeenCalledWith('장보기')
    expect(input).toHaveValue('')
  })

  it('공백만 입력하면 onAdd를 호출하지 않는다', async () => {
    const onAdd = vi.fn().mockResolvedValue(true)
    render(<TodoInput onAdd={onAdd} />)

    await userEvent.type(screen.getByRole('textbox', { name: '할 일' }), '   ')
    await userEvent.click(screen.getByRole('button', { name: '추가' }))

    expect(onAdd).not.toHaveBeenCalled()
  })

  it('추가 요청이 끝나기 전에는 버튼이 비활성화되어 중복 추가되지 않는다', async () => {
    let finish: () => void = () => {}
    const onAdd = vi.fn(
      () => new Promise<boolean>((resolve) => (finish = () => resolve(true))),
    )
    render(<TodoInput onAdd={onAdd} />)
    const button = screen.getByRole('button', { name: '추가' })

    await userEvent.type(
      screen.getByRole('textbox', { name: '할 일' }),
      '장보기',
    )
    await userEvent.click(button)
    await userEvent.click(button)

    expect(button).toBeDisabled()
    expect(onAdd).toHaveBeenCalledTimes(1)
    finish()
  })

  it('제목은 최대 100자까지 입력할 수 있다', () => {
    render(<TodoInput onAdd={vi.fn()} />)

    expect(screen.getByRole('textbox', { name: '할 일' })).toHaveAttribute(
      'maxLength',
      '100',
    )
  })
  it('추가에 실패하면 입력한 내용을 그대로 남겨 둔다', async () => {
    const onAdd = vi.fn().mockResolvedValue(false)
    render(<TodoInput onAdd={onAdd} />)
    const input = screen.getByRole('textbox', { name: '할 일' })

    await userEvent.type(input, '장보기{Enter}')

    expect(onAdd).toHaveBeenCalledWith('장보기')
    expect(input).toHaveValue('장보기')
  })
})
