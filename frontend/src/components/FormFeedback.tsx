import { useEffect, useRef } from 'react'
import { ApiError, message } from '../services/api'

const labels: Record<string, string> = { fullName: 'Họ tên', phone: 'Số điện thoại', message: 'Nhu cầu', consent: 'Đồng ý liên hệ', name: 'Tên gói', code: 'Mã gói', durationDays: 'Thời lượng', reason: 'Lý do', startDate: 'Ngày bắt đầu' }

export function FormFeedback({ error, prefix = '' }: { error: unknown; prefix?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (error) ref.current?.focus() }, [error])
  if (!error) return null
  return <div className="form-error" role="alert" tabIndex={-1} ref={ref}>
    <strong>{message(error)}</strong>
    {error instanceof ApiError && error.fieldErrors.length > 0 && <ul>{error.fieldErrors.map((field, index) => <li key={index}>
      {document.getElementById(`${prefix}${field.field}`)
        ? <a href={`#${prefix}${field.field}`}>{labels[field.field] ?? 'Thông tin'}: {field.message}</a>
        : <span>{labels[field.field] ?? 'Thông tin'}: {field.message}</span>}
    </li>)}</ul>}
  </div>
}

export function Pagination({ page, total, size = 20, onChange }: { page: number; total: number; size?: number; onChange: (page: number) => void }) {
  return <nav className="pagination" aria-label="Phân trang">
    <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>Trang trước</button>
    <span>Trang {page + 1} · {total} kết quả</span>
    <button type="button" disabled={(page + 1) * size >= total} onClick={() => onChange(page + 1)}>Trang sau</button>
  </nav>
}
