import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => vi.useRealTimers())
beforeEach(() => window.history.replaceState(null, '', '/development'))

describe('Dino Fitness development preview', () => {
  it('shows development context while checking the actual API', async () => {
    let finish!: (value: Response) => void
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => { finish = resolve })))
    render(<App />)
    expect(screen.getByText('Bản phát triển')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Dino Fitness/i })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Đang kiểm tra kết nối')
    await act(async () => finish(new Response('{"status":"UP"}', { status: 200 })))
    expect(await screen.findByText('Đã kết nối backend')).toBeInTheDocument()
  })

  it('retains an honest error state and allows retry after a server failure', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(new Response('{"status":"UP"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)
    expect(await screen.findByText('Chưa kết nối được backend')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại kết nối' }))
    expect(await screen.findByText('Đã kết nối backend')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not treat an unexpected API response as a healthy backend', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"status":"DOWN"}', { status: 200 })))
    render(<App />)
    expect(await screen.findByText('Chưa kết nối được backend')).toBeInTheDocument()
  })

  it('leaves the loading state when the API stops responding', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => new Promise((_resolve, reject) => {
      options.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
    })))
    render(<App />)
    await act(async () => { await vi.advanceTimersByTimeAsync(8000) })
    expect(screen.getByText('Chưa kết nối được backend')).toBeInTheDocument()
  })
})
