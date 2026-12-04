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

  function sentHeaders(fetchMock: ReturnType<typeof vi.fn>) {
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    return new Headers(init.headers)
  }

  it('성공하면 JSON 본문을 돌려준다', async () => {
    const fetchMock = mockFetch(jsonResponse([{ id: 1 }], 200))

    const result = await request<{ id: number }[]>('/api/todos')

    expect(result).toEqual([{ id: 1 }])
    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8080/api/todos')
  })

  it('본문이 없는 요청에는 Content-Type을 붙이지 않는다', async () => {
    const fetchMock = mockFetch(jsonResponse([], 200))

    await request('/api/todos')

    expect(sentHeaders(fetchMock).has('Content-Type')).toBe(false)
  })

  it('본문이 있는 요청에는 JSON Content-Type을 붙인다', async () => {
    const fetchMock = mockFetch(jsonResponse({ id: 1 }, 201))

    await request('/api/todos', { method: 'POST', body: '{"title":"장보기"}' })

    expect(sentHeaders(fetchMock).get('Content-Type')).toBe('application/json')
  })

  it('호출한 쪽이 넘긴 헤더는 Headers 객체여도 유지한다', async () => {
    const fetchMock = mockFetch(jsonResponse([], 200))

    await request('/api/todos', { headers: new Headers({ 'X-Trace': 'abc' }) })

    expect(sentHeaders(fetchMock).get('X-Trace')).toBe('abc')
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
