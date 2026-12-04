export type Todo = {
  id: number
  title: string
  completed: boolean
  createdAt: string
}

export type TodoFilter = 'all' | 'active' | 'completed'
