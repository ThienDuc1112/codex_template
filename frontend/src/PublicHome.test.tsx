import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PublicHome from './PublicHome'

function installApi(responses: Response[]) {
  const submitted: Record<string, unknown>[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, options?: RequestInit) => {
    if (url.endsWith('/site-content')) return new Response(JSON.stringify({ brandName: 'Dino Fitness', introduction: 'Giới thiệu CLB', consentVersion: 'contact-v1', gallery: [{ src: '/club/dino-club-01.jpg', alt: 'Poster Dino Fitness', caption: 'Tư liệu CLB', width: 206, height: 206 }] }))
    if (url.endsWith('/csrf')) return new Response('{"token":"test-csrf","headerName":"X-CSRF-TOKEN"}')
    submitted.push(JSON.parse(String(options?.body)))
    return responses.shift()!
  }))
  return submitted
}

function fillForm() {
  fireEvent.change(screen.getByLabelText('Họ tên'), { target: { value: 'Khách thử nghiệm' } })
  fireEvent.change(screen.getByLabelText('Số điện thoại'), { target: { value: '0901234567' } })
  fireEvent.click(screen.getByRole('checkbox'))
}

describe('public consultation', () => {
  it('uses local club photos and identifies historical promotional material', async () => {
    installApi([]); render(<PublicHome />)
    expect(await screen.findByAltText('Poster Dino Fitness')).toHaveAttribute('src', '/club/dino-club-01.jpg')
    expect(screen.getByText(/không phải bảng giá hiện hành/)).toBeInTheDocument()
  })
  it('retains input and request identity on a failed submission, then confirms only API success', async () => {
    const submitted = installApi([new Response('{"message":"Chưa lưu được."}', { status: 503 }), new Response('{"id":"test","status":"RECEIVED"}', { status: 201 })])
    render(<PublicHome />)
    await waitFor(() => expect(screen.getByRole('button', { name: /Gửi yêu cầu tư vấn/ })).toBeEnabled())
    fillForm(); fireEvent.submit(screen.getByRole('form', { name: 'Yêu cầu tư vấn' }))
    expect(await screen.findByText('Chưa lưu được.')).toBeInTheDocument()
    expect(screen.getByLabelText('Họ tên')).toHaveValue('Khách thử nghiệm')
    expect(screen.queryByText('Đã tiếp nhận yêu cầu tư vấn')).not.toBeInTheDocument()
    fireEvent.submit(screen.getByRole('form', { name: 'Yêu cầu tư vấn' }))
    expect(await screen.findByText('Đã tiếp nhận yêu cầu tư vấn')).toBeInTheDocument()
    expect(submitted[0].requestId).toBe(submitted[1].requestId)
  })
})
