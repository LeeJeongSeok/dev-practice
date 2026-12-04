import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, request } from './client'

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(
  body: unknown,
  status: number,
  contentType = 'application/json',
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': contentType },
  })
}

describe('request', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('성공하면 JSON 본문을 돌려준다', async () => {
    const fetchMock = mockFetch(jsonResponse([{ id: 1 }], 200))

    const result = await request<{ id: number }[]>('/api/todos')

    expect(result).toEqual([{ id: 1 }])
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/todos',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }),
    )
  })

  it('204면 undefined를 돌려준다', async () => {
    mockFetch(new Response(null, { status: 204 }))

    await expect(
      request('/api/todos/1', { method: 'DELETE' }),
    ).resolves.toBeUndefined()
  })

  it('실패 응답이면 ProblemDetail의 detail을 메시지로 가진 ApiError를 던진다', async () => {
    mockFetch(
      jsonResponse(
        {
          title: 'Not Found',
          status: 404,
          detail: '할 일을 찾을 수 없습니다. id=99',
        },
        404,
        'application/problem+json',
      ),
    )

    const error = await request('/api/todos/99').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(404)
    expect((error as ApiError).message).toBe('할 일을 찾을 수 없습니다. id=99')
  })

  it('서버에 연결할 수 없으면 status 0인 ApiError를 던진다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    )

    const error = await request('/api/todos').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(0)
    expect((error as ApiError).message).toBe('서버에 연결할 수 없습니다.')
  })
})
