const BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type ProblemDetail = {
  title?: string
  detail?: string
  status?: number
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const problem = (await response.json()) as ProblemDetail
    return (
      problem.detail ??
      problem.title ??
      `요청에 실패했습니다. (${response.status})`
    )
  } catch {
    return `요청에 실패했습니다. (${response.status})`
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // 본문이 있을 때만 Content-Type을 붙인다. GET/DELETE에 붙이면 매번 CORS 사전 요청이 생긴다.
  const headers = new Headers(init?.headers)
  if (init?.body != null && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, '서버에 연결할 수 없습니다.')
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }
  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}
