import { useState } from 'react'
import { TodoFilter } from './features/todos/components/TodoFilter'
import { TodoInput } from './features/todos/components/TodoInput'
import { TodoList } from './features/todos/components/TodoList'
import { filterTodos } from './features/todos/filterTodos'
import { useTodos } from './features/todos/hooks/useTodos'
import type { TodoFilter as Filter } from './features/todos/types'

function App() {
  const {
    todos,
    pendingIds,
    isLoading,
    error,
    addTodo,
    toggleTodo,
    removeTodo,
  } = useTodos()
  const [filter, setFilter] = useState<Filter>('all')

  const visibleTodos = filterTodos(todos, filter)
  const remainingCount = todos.filter((todo) => !todo.completed).length

  return (
    <main className="app">
      <h1>할 일</h1>
      <TodoInput onAdd={addTodo} />
      <TodoFilter value={filter} onChange={setFilter} />
      {error && (
        <p role="alert" className="app-error">
          {error}
        </p>
      )}
      {isLoading ? (
        <p>불러오는 중...</p>
      ) : (
        <>
          <TodoList
            todos={visibleTodos}
            pendingIds={pendingIds}
            onToggle={toggleTodo}
            onRemove={removeTodo}
          />
          <p className="todo-count">남은 할 일 {remainingCount}개</p>
        </>
      )}
    </main>
  )
}

export default App
