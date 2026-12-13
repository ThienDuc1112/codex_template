export interface FieldError { field: string; message: string }
export class ApiError extends Error {
  constructor(public status: number, message: string, public fieldErrors: FieldError[] = []) { super(message) }
}
export interface Page<T> { items: T[]; page: number; size: number; totalElements: number }
export interface Staff { id: string; username: string; displayName: string }
export interface Member { id: string; memberCode: string; fullName: string; phone: string; archivedAt: string | null; archiveReason: string | null; version: number }
export interface Plan { id: string; code: string; name: string; durationDays: number; active: boolean; version: number }
export interface Membership { id: string; planName: string; planCode: string; startDate: string; endDate: string; status: 'UPCOMING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED'; version: number; cancelReason: string | null }
export interface Consultation { id: string; fullName: string; phone: string; message: string; status: 'NEW' | 'CONTACTED' | 'CLOSED'; version: number; createdAt: string }
export interface ClubImage { src: string; alt: string; caption: string; width: number; height: number }
export interface SiteContent { brandName: string; introduction: string; facebookUrl: string; consentVersion: string; gallery: ClubImage[] }

async function responseBody<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T
  let body: Record<string, unknown> = {}
  try { body = await response.json() } catch { /* A proxy may return HTML when the service is down. */ }
  if (!response.ok) {
    throw new ApiError(response.status, typeof body.message === 'string' ? body.message : 'Chưa thể kết nối. Vui lòng thử lại.', Array.isArray(body.fieldErrors) ? body.fieldErrors as FieldError[] : [])
  }
  return body as T
}

export async function api<T>(path: string, method = 'GET', payload?: unknown): Promise<T> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (method !== 'GET') {
      const csrf = await fetch('/api/v1/auth/csrf', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(12000) })
      const token = await responseBody<{ token: string; headerName: string }>(csrf)
      headers[token.headerName] = token.token
      headers['Content-Type'] = payload instanceof URLSearchParams ? 'application/x-www-form-urlencoded' : 'application/json'
    }
    return await responseBody<T>(await fetch(`/api/v1${path}`, {
      method, headers, credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(12000),
      body: payload === undefined ? undefined : payload instanceof URLSearchParams ? payload.toString() : JSON.stringify(payload),
    }))
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 && path.startsWith('/staff/')) window.dispatchEvent(new Event('dino:unauthorized'))
      throw error
    }
    throw new ApiError(0, 'Kết nối bị gián đoạn. Nội dung đã nhập vẫn được giữ; vui lòng thử lại.')
  }
}

export function message(error: unknown): string { return error instanceof Error ? error.message : 'Chưa thể xử lý. Vui lòng thử lại.' }
export function displayDate(value: string): string { const parts = value.slice(0, 10).split('-'); return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value }
export const statusNames: Record<string, string> = { ACTIVE: 'Đang hiệu lực', UPCOMING: 'Chưa bắt đầu', EXPIRED: 'Hết hạn', CANCELLED: 'Đã hủy', NEW: 'Mới', CONTACTED: 'Đã liên hệ', CLOSED: 'Đã xử lý' }
