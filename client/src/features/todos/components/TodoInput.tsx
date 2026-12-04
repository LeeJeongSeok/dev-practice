import { useState, type FormEvent } from 'react'

const MAX_TITLE_LENGTH = 100

type TodoInputProps = {
  onAdd: (title: string) => Promise<void>
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [title, setTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || isSubmitting) return

    setIsSubmitting(true)
    try {
      await onAdd(trimmed)
      setTitle('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="할 일"
        placeholder="할 일을 입력하세요..."
        maxLength={MAX_TITLE_LENGTH}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <button type="submit" disabled={isSubmitting}>
        추가
      </button>
    </form>
  )
}
