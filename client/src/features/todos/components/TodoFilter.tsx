import type { TodoFilter as Filter } from '../types'

const FILTER_OPTIONS: { value: Filter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행중' },
  { value: 'completed', label: '완료' },
]

type TodoFilterProps = {
  value: Filter
  onChange: (filter: Filter) => void
}

export function TodoFilter({ value, onChange }: TodoFilterProps) {
  return (
    <div className="todo-filter">
      {FILTER_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
