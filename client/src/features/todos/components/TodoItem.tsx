import type { Todo } from '../types'

type TodoItemProps = {
  todo: Todo
  isPending: boolean
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

export function TodoItem({
  todo,
  isPending,
  onToggle,
  onRemove,
}: TodoItemProps) {
  const className = [
    'todo-item',
    todo.completed && 'completed',
    isPending && 'pending',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li className={className} aria-busy={isPending}>
      <label className="todo-label">
        <input
          type="checkbox"
          checked={todo.completed}
          disabled={isPending}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo-title">{todo.title}</span>
      </label>
      <button
        type="button"
        className="todo-remove"
        aria-label={`${todo.title} 삭제`}
        disabled={isPending}
        onClick={() => onRemove(todo.id)}
      >
        ✕
      </button>
    </li>
  )
}
