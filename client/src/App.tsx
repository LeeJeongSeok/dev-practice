import { TodoList } from './features/todos/components/TodoList'
import { useTodos } from './features/todos/hooks/useTodos'

function App() {
  const { todos, isLoading, error, toggleTodo, removeTodo } = useTodos()

  return (
    <main className="app">
      <h1>할 일</h1>
      {error && (
        <p role="alert" className="app-error">
          {error}
        </p>
      )}
      {isLoading ? (
        <p>불러오는 중...</p>
      ) : (
        <TodoList todos={todos} onToggle={toggleTodo} onRemove={removeTodo} />
      )}
    </main>
  )
}

export default App
