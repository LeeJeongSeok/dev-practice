import type { Todo } from '../types'
import { TodoItem } from './TodoItem'

type TodoListProps = {
  todos: Todo[]
  /** 요청이 진행 중인 할 일 id */
  pendingIds: ReadonlySet<number>
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

export function TodoList({
  todos,
  pendingIds,
  onToggle,
  onRemove,
}: TodoListProps) {
  if (todos.length === 0) {
    return <p className="todo-empty">할 일이 없습니다.</p>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isPending={pendingIds.has(todo.id)}
          onToggle={onToggle}
          onRemove={onRemove}
        />
      ))}
    </ul>
  )
}
