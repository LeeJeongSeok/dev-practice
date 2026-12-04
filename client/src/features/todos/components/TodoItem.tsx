import type { Todo } from '../types'

type TodoItemProps = {
  todo: Todo
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

export function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  return (
    <li className={todo.completed ? 'todo-item completed' : 'todo-item'}>
      <label className="todo-label">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo-title">{todo.title}</span>
      </label>
      <button
        type="button"
        className="todo-remove"
        aria-label={`${todo.title} 삭제`}
        onClick={() => onRemove(todo.id)}
      >
        ✕
      </button>
    </li>
  )
}
