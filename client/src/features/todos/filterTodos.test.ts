import { describe, expect, it } from 'vitest'
import { filterTodos } from './filterTodos'
import type { Todo } from './types'

const active: Todo = {
  id: 1,
  title: '장보기',
  completed: false,
  createdAt: '2026-12-04T10:00:00Z',
}
const done: Todo = {
  id: 2,
  title: '운동',
  completed: true,
  createdAt: '2026-12-04T11:00:00Z',
}

describe('filterTodos', () => {
  it('all이면 전부 돌려준다', () => {
    expect(filterTodos([active, done], 'all')).toEqual([active, done])
  })

  it('active면 미완료만 돌려준다', () => {
    expect(filterTodos([active, done], 'active')).toEqual([active])
  })

  it('completed면 완료만 돌려준다', () => {
    expect(filterTodos([active, done], 'completed')).toEqual([done])
  })
})
