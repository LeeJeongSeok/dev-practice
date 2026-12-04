import { useState, type FormEvent } from 'react'

const MAX_TITLE_LENGTH = 100

type TodoInputProps = {
  /** 추가에 성공하면 true를 돌려준다. 실패하면 입력 내용을 남겨 둔다. */
  onAdd: (title: string) => Promise<boolean>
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
      const succeeded = await onAdd(trimmed)
      if (succeeded) {
        setTitle('')
      }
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
