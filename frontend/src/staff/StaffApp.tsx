import { useEffect, useState, type FormEvent } from 'react'
import { api, ApiError, type Staff } from '../services/api'
import { FormFeedback } from '../components/FormFeedback'
import { useOperation } from './hooks'
import { MembersPage, MemberDetail } from './members'
import { PlansPage, ConsultationsPage } from './operations'

export default function StaffApp() {
  const [user, setUser] = useState<Staff | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState<unknown>(null)
  const operation = useOperation()
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  useEffect(() => {
    let active = true
    api<Staff>('/auth/me').then(profile => { if (active) setUser(profile) }).catch(error => { if (active && (!(error instanceof ApiError) || error.status !== 401)) setSessionError(error) }).finally(() => { if (active) setLoading(false) })
    const expired = () => { setUser(null); setCredentials(value => ({ ...value, password: '' })); setSessionError(new Error('Phiên làm việc đã kết thúc. Vui lòng đăng nhập lại.')) }
    window.addEventListener('dino:unauthorized', expired)
    return () => { active = false; window.removeEventListener('dino:unauthorized', expired) }
  }, [])

  function login(event: FormEvent) {
    event.preventDefault()
    void operation.run(async () => {
      await api('/auth/login', 'POST', new URLSearchParams(credentials))
      setUser(await api<Staff>('/auth/me')); setSessionError(null); setCredentials({ username: '', password: '' })
    })
  }
  if (loading) return <main className="login-shell"><p role="status">Đang kiểm tra phiên làm việc…</p></main>
  if (!user) return <main className="login-shell"><a className="wordmark" href="/">dino<span>fitness</span><i>.</i></a>
    <div className="login-card"><p className="eyebrow">Khu vực nhân viên</p><h1>Chào mừng trở lại.</h1><p>Đăng nhập để quản lý tư vấn, hội viên và gói tập.</p>
      <form onSubmit={login} aria-label="Đăng nhập nhân viên"><FormFeedback error={operation.error ?? sessionError} />
        <label htmlFor="username">Tên đăng nhập<input id="username" autoComplete="username" required maxLength={64} value={credentials.username} onChange={event => setCredentials({ ...credentials, username: event.target.value })} /></label>
        <label htmlFor="password">Mật khẩu<input id="password" type="password" autoComplete="current-password" required maxLength={128} value={credentials.password} onChange={event => setCredentials({ ...credentials, password: event.target.value })} /></label>
        <button className="primary-button" disabled={operation.busy} type="submit">{operation.busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form><p className="photo-note">Chưa có tài khoản hoặc cần khôi phục truy cập? Liên hệ người vận hành được CLB chỉ định.</p><a className="text-link" href="/">← Về website CLB</a>
    </div></main>

  const pathname = window.location.pathname
  const memberId = /^\/staff\/members\/([a-f0-9-]+)$/.exec(pathname)?.[1]
  const section = pathname.startsWith('/staff/plans') ? 'plans' : pathname.startsWith('/staff/consultations') ? 'consultations' : 'members'
  return <div className="staff-shell"><a className="skip-link" href="#staff-main">Đến nội dung chính</a>
    <aside className="staff-sidebar"><a className="wordmark" href="/">dino<span>fitness</span><i>.</i></a><p className="sidebar-caption">Không gian làm việc</p>
      <nav aria-label="Điều hướng nhân viên"><a aria-current={section === 'members' ? 'page' : undefined} href="/staff/members">Hội viên</a><a aria-current={section === 'plans' ? 'page' : undefined} href="/staff/plans">Gói tập</a><a aria-current={section === 'consultations' ? 'page' : undefined} href="/staff/consultations">Yêu cầu tư vấn</a></nav>
      <a className="back-to-site" href="/">← Website CLB</a>
    </aside>
    <div className="staff-workspace"><header className="staff-topbar"><span>{user.displayName}</span><button type="button" disabled={operation.busy} onClick={() => void operation.run(async () => { await api('/auth/logout', 'POST'); setUser(null) })}>Đăng xuất</button></header>
      <main id="staff-main"><FormFeedback error={operation.error} />{memberId ? <MemberDetail id={memberId} /> : section === 'plans' ? <PlansPage /> : section === 'consultations' ? <ConsultationsPage /> : <MembersPage />}</main>
    </div>
  </div>
}
