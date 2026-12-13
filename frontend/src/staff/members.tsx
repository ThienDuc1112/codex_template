import { useRef, useState } from 'react'
import { FormFeedback, Pagination } from '../components/FormFeedback'
import { api, displayDate, statusNames, type Member, type Membership, type Page, type Plan } from '../services/api'
import { useOperation, useResource } from './hooks'

export function MembersPage() {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [archived, setArchived] = useState(false)
  const [profile, setProfile] = useState({ fullName: '', phone: '' })
  const [candidatePhone, setCandidatePhone] = useState('')
  const normalizedPhone = profile.phone.trim().replace(/[\s().-]/g, '')
  const duplicates = useResource<Page<Member>>(candidatePhone && candidatePhone === normalizedPhone ? `/staff/members?q=${encodeURIComponent(candidatePhone)}&size=5` : null)
  const list = useResource<Page<Member>>(`/staff/members?q=${encodeURIComponent(query)}&archived=${archived}&page=${page}`)
  const operation = useOperation()
  return <><div className="page-heading"><div><p className="eyebrow">Quản lý CLB</p><h1>Hội viên</h1><p>Hồ sơ và lịch sử gói tập, tập trung tại một nơi.</p></div><span className="count-pill">{list.data?.totalElements ?? '—'} hồ sơ</span></div>
    <section className="staff-panel"><h2>Thêm hội viên</h2><form className="inline-form" aria-label="Thêm hội viên" onSubmit={event => {
      event.preventDefault(); void operation.run(async () => { await api('/staff/members', 'POST', profile); setProfile({ fullName: '', phone: '' }); list.reload() }, 'Đã tạo hồ sơ hội viên.')
    }}><label htmlFor="member-fullName">Họ tên<input id="member-fullName" required maxLength={100} value={profile.fullName} onChange={event => setProfile({ ...profile, fullName: event.target.value })} /></label>
      <label htmlFor="member-phone">Số điện thoại<input id="member-phone" type="tel" required maxLength={30} value={profile.phone} onChange={event => setProfile({ ...profile, phone: event.target.value })} onBlur={() => setCandidatePhone(normalizedPhone.length >= 8 ? normalizedPhone : '')} /></label><button className="primary-button" type="submit" disabled={operation.busy}>Tạo hồ sơ</button></form>
      {duplicates.data && duplicates.data.totalElements > 0 && <p className="photo-note">Có hồ sơ dùng số liên hệ tương tự: {duplicates.data.items.map((item, index) => <span key={item.id}>{index > 0 ? ', ' : ''}<a className="table-link" href={`/staff/members/${item.id}`}>{item.fullName}</a></span>)}. Kiểm tra trước khi tạo; không tự động gộp vì nhiều người có thể dùng chung số.</p>}
      <FormFeedback error={operation.error} prefix="member-" />{operation.notice && <p className="notice" role="status">{operation.notice}</p>}
    </section>
    <section className="staff-panel"><div className="panel-heading"><h2>Danh sách hội viên</h2><button type="button" onClick={list.reload}>Tải lại danh sách</button></div>
      <form className="search-form" onSubmit={event => { event.preventDefault(); setPage(0); setQuery(search) }}><label htmlFor="member-search">Tìm theo mã, tên hoặc số điện thoại<input id="member-search" maxLength={100} value={search} onChange={event => setSearch(event.target.value)} /></label><button type="submit">Tìm kiếm</button>
        <label className="checkbox-label"><input type="checkbox" checked={archived} onChange={event => { setArchived(event.target.checked); setPage(0) }} />Hồ sơ đã lưu trữ</label></form>
      <FormFeedback error={list.error} />{list.loading && <p role="status">Đang tải hội viên…</p>}
      {list.data && <>{list.data.items.length === 0 ? <p className="empty-state">Chưa có hội viên phù hợp.</p> : <div className="table-scroll"><table><thead><tr><th>Mã hội viên</th><th>Họ tên</th><th>Số điện thoại</th><th>Chi tiết</th></tr></thead><tbody>{list.data.items.map(member => <tr key={member.id}><td className="member-code">{member.memberCode}</td><td>{member.fullName}</td><td>{member.phone}</td><td><a className="table-link" href={`/staff/members/${member.id}`}>Xem hồ sơ</a></td></tr>)}</tbody></table></div>}
        <Pagination page={page} total={list.data.totalElements} onChange={setPage} /></>}
    </section></>
}

export function MemberDetail({ id }: { id: string }) {
  const profile = useResource<Member>(`/staff/members/${id}`)
  if (profile.loading) return <p role="status">Đang tải hồ sơ…</p>
  if (profile.error || !profile.data) return <><a href="/staff/members">← Danh sách hội viên</a><FormFeedback error={profile.error} /><button type="button" onClick={profile.reload}>Thử tải lại</button></>
  return <MemberEditor key={`${id}-${profile.data.version}`} member={profile.data} reload={profile.reload} />
}

function MemberEditor({ member, reload }: { member: Member; reload: () => void }) {
  const [form, setForm] = useState({ fullName: member.fullName, phone: member.phone })
  const [reason, setReason] = useState('')
  const [archiving, setArchiving] = useState(false)
  const operation = useOperation()
  return <><a className="back-link" href="/staff/members">← Danh sách hội viên</a><div className="page-heading"><div><p className="eyebrow">Hồ sơ hội viên</p><h1>{member.fullName}</h1><p className="member-code">{member.memberCode}</p></div><span className="count-pill">{member.archivedAt ? 'Đã lưu trữ' : 'Đang sử dụng'}</span></div>
    <section className="staff-panel"><h2>Thông tin liên hệ</h2><form className="inline-form" onSubmit={event => { event.preventDefault(); void operation.run(async () => { await api(`/staff/members/${member.id}`, 'PATCH', { ...form, version: member.version }); reload() }, 'Đã lưu thay đổi.') }}>
      <label htmlFor="edit-fullName">Họ tên<input id="edit-fullName" required maxLength={100} value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} /></label>
      <label htmlFor="edit-phone">Số điện thoại<input id="edit-phone" type="tel" required maxLength={30} value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></label><button className="primary-button" type="submit" disabled={operation.busy}>Lưu thay đổi</button>
    </form><FormFeedback error={operation.error} prefix="edit-" />
      {Boolean(operation.error) && <button type="button" onClick={reload}>Tải lại phiên bản mới</button>}
      {!member.archivedAt && <div className="archive-area">{!archiving ? <button className="danger-button" type="button" onClick={() => setArchiving(true)}>Lưu trữ hồ sơ</button> : <form onSubmit={event => { event.preventDefault(); void operation.run(async () => { await api(`/staff/members/${member.id}/archive`, 'POST', { reason, version: member.version }); reload() }) }}>
        <p>Hồ sơ lưu trữ không thể đăng ký gói mới. Các kỳ và lịch sử hiện có được giữ nguyên.</p><label htmlFor="archive-reason">Lý do lưu trữ<textarea id="archive-reason" required maxLength={500} value={reason} onChange={event => setReason(event.target.value)} /></label><div className="button-row"><button type="submit" className="danger-button" disabled={operation.busy}>Xác nhận lưu trữ</button><button type="button" onClick={() => setArchiving(false)}>Giữ hồ sơ</button></div></form>}</div>}
      {member.archivedAt && <p className="photo-note">Lý do lưu trữ: {member.archiveReason}</p>}
    </section>
    <Memberships member={member} />
  </>
}

function Memberships({ member }: { member: Member }) {
  const [page, setPage] = useState(0)
  const [planPage, setPlanPage] = useState(0)
  const list = useResource<Page<Membership>>(`/staff/members/${member.id}/memberships?page=${page}`)
  const plans = useResource<Page<Plan>>(`/staff/plans?active=true&page=${planPage}&size=20`)
  const [planId, setPlanId] = useState('')
  const [startDate, setStartDate] = useState(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()))
  const [renewal, setRenewal] = useState(false)
  const [cancelling, setCancelling] = useState<Membership | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const operation = useOperation()
  const pending = useRef<{ key: string; id: string } | null>(null)
  function save() {
    const key = `${member.id}/${planId}/${renewal ? 'renew' : startDate}`
    if (pending.current?.key !== key) pending.current = { key, id: crypto.randomUUID() }
    void operation.run(async () => {
      await api(`/staff/members/${member.id}/${renewal ? 'renewals' : 'memberships'}`, 'POST', { planId, ...(!renewal ? { startDate } : {}), requestId: pending.current!.id })
      pending.current = null; list.reload()
    }, renewal ? 'Đã tạo kỳ gia hạn.' : 'Đã đăng ký gói tập.')
  }
  return <section className="staff-panel"><div className="panel-heading"><h2>Đăng ký và thời hạn gói tập</h2><button type="button" onClick={list.reload}>Tải lại lịch sử</button></div>
    {!member.archivedAt && <form className="membership-form" aria-label="Đăng ký gói tập" onSubmit={event => { event.preventDefault(); save() }}>
      <label htmlFor="membership-plan">Gói tập<select id="membership-plan" required value={planId} onChange={event => setPlanId(event.target.value)}><option value="">Chọn gói tập</option>{plans.data?.items.map(plan => <option key={plan.id} value={plan.id}>{plan.name} · {plan.durationDays} ngày</option>)}</select></label>
      {plans.data && plans.data.totalElements > 20 && <Pagination page={planPage} total={plans.data.totalElements} onChange={next => { setPlanPage(next); setPlanId('') }} />}
      {plans.data?.totalElements === 0 && <p>Chưa có gói đang sử dụng. <a className="table-link" href="/staff/plans">Tạo gói tập trước</a>.</p>}
      <FormFeedback error={plans.error} />
      <label className="checkbox-label"><input type="checkbox" checked={renewal} onChange={event => setRenewal(event.target.checked)} />Gia hạn sau kỳ hiện có; nếu hết hạn, bắt đầu từ hôm nay</label>
      {!renewal && <label htmlFor="membership-startDate">Ngày bắt đầu<input id="membership-startDate" type="date" required value={startDate} onChange={event => setStartDate(event.target.value)} /></label>}
      <button className="primary-button" type="submit" disabled={operation.busy || !planId}>{renewal ? 'Gia hạn gói tập' : 'Đăng ký gói tập'}</button><p className="photo-note">Ngày kết thúc được tính gồm cả ngày bắt đầu. Một hội viên không có hai kỳ chưa hủy chồng thời hạn.</p>
    </form>}
    <FormFeedback error={operation.error} prefix="membership-" />{operation.notice && <p className="notice" role="status">{operation.notice}</p>}
    {cancelling && <form className="cancel-form" onSubmit={event => { event.preventDefault(); void operation.run(async () => { await api(`/staff/memberships/${cancelling.id}/cancel`, 'POST', { reason: cancelReason, version: cancelling.version }); setCancelling(null); setCancelReason(''); list.reload() }, 'Đã hủy kỳ đăng ký, lịch sử vẫn được giữ.') }}>
      <h3>Hủy kỳ {cancelling.planName}</h3><label htmlFor="cancel-reason">Lý do hủy<textarea id="cancel-reason" required maxLength={500} value={cancelReason} onChange={event => setCancelReason(event.target.value)} /></label><div className="button-row"><button className="danger-button" type="submit" disabled={operation.busy}>Xác nhận hủy kỳ</button><button type="button" onClick={() => setCancelling(null)}>Giữ kỳ đăng ký</button></div>
    </form>}
    <FormFeedback error={list.error} />{list.loading && <p role="status">Đang tải lịch sử gói…</p>}{list.data && <>{list.data.items.length === 0 ? <p className="empty-state">Chưa có kỳ đăng ký gói.</p> : <div className="table-scroll"><table><thead><tr><th>Gói đã đăng ký</th><th>Từ ngày</th><th>Đến ngày</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{list.data.items.map(item => <tr key={item.id}><td>{item.planName}</td><td>{displayDate(item.startDate)}</td><td>{displayDate(item.endDate)}</td><td><span className={`status-badge ${item.status.toLowerCase()}`}>{statusNames[item.status]}</span></td><td>{item.status !== 'CANCELLED' ? <button type="button" onClick={() => { setCancelling(item); setCancelReason('') }}>Hủy kỳ</button> : <span>{item.cancelReason}</span>}</td></tr>)}</tbody></table></div>}<Pagination page={page} total={list.data.totalElements} onChange={setPage} /></>}
  </section>
}
