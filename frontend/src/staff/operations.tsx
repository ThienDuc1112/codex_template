import { useState } from 'react'
import { FormFeedback, Pagination } from '../components/FormFeedback'
import { api, statusNames, type Consultation, type Page, type Plan } from '../services/api'
import { useOperation, useResource } from './hooks'

export function PlansPage() {
  const [page, setPage] = useState(0)
  const list = useResource<Page<Plan>>(`/staff/plans?page=${page}`)
  const [form, setForm] = useState({ code: '', name: '', durationDays: '30' })
  const [editing, setEditing] = useState<Plan | null>(null)
  const operation = useOperation()
  return <><div className="page-heading"><div><p className="eyebrow">Quản lý CLB</p><h1>Gói tập</h1><p>Thiết lập gói theo số ngày. Thay đổi gói không sửa lịch sử hội viên.</p></div></div>
    <section className="staff-panel"><h2>Tạo gói tập</h2><form className="inline-form" aria-label="Tạo gói tập" onSubmit={event => { event.preventDefault(); void operation.run(async () => { await api('/staff/plans', 'POST', { ...form, durationDays: Number(form.durationDays) }); setForm({ code: '', name: '', durationDays: '30' }); list.reload() }, 'Đã tạo gói tập.') }}>
      <label htmlFor="plan-code">Mã gói<input id="plan-code" required pattern="[a-zA-Z0-9_-]{1,32}" maxLength={32} value={form.code} onChange={event => setForm({ ...form, code: event.target.value })} /></label><label htmlFor="plan-name">Tên gói<input id="plan-name" required maxLength={100} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label><label htmlFor="plan-durationDays">Thời lượng (ngày)<input id="plan-durationDays" type="number" required min={1} max={3660} value={form.durationDays} onChange={event => setForm({ ...form, durationDays: event.target.value })} /></label><button className="primary-button" type="submit" disabled={operation.busy}>Tạo gói tập</button>
    </form><FormFeedback error={operation.error} prefix="plan-" />{operation.notice && <p className="notice" role="status">{operation.notice}</p>}</section>
    {editing && <PlanEditor key={editing.id} plan={editing} close={() => setEditing(null)} saved={() => { setEditing(null); list.reload() }} />}
    <section className="staff-panel"><div className="panel-heading"><h2>Danh mục gói</h2><button type="button" onClick={list.reload}>Tải lại danh mục</button></div><FormFeedback error={list.error} />{list.loading && <p role="status">Đang tải gói tập…</p>}{list.data && <>{list.data.items.length === 0 ? <p className="empty-state">Chưa có gói tập. Tạo gói đầu tiên ở biểu mẫu phía trên.</p> : <div className="table-scroll"><table><thead><tr><th>Mã</th><th>Tên gói</th><th>Thời lượng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{list.data.items.map(plan => <tr key={plan.id}><td>{plan.code}</td><td>{plan.name}</td><td>{plan.durationDays} ngày</td><td>{plan.active ? 'Đang sử dụng' : 'Ngừng sử dụng'}</td><td><button type="button" onClick={() => setEditing(plan)}>Sửa gói</button></td></tr>)}</tbody></table></div>}<Pagination page={page} total={list.data.totalElements} onChange={setPage} /></>}</section>
  </>
}

function PlanEditor({ plan, close, saved }: { plan: Plan; close: () => void; saved: () => void }) {
  const [name, setName] = useState(plan.name)
  const [days, setDays] = useState(String(plan.durationDays))
  const [active, setActive] = useState(plan.active)
  const operation = useOperation()
  return <section className="staff-panel"><h2>Sửa gói {plan.code}</h2><form onSubmit={event => { event.preventDefault(); void operation.run(async () => { await api(`/staff/plans/${plan.id}`, 'PATCH', { name, durationDays: Number(days), active, version: plan.version }); saved() }) }}>
    <FormFeedback error={operation.error} prefix="edit-plan-" /><label htmlFor="edit-plan-name">Tên gói<input id="edit-plan-name" required maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label><label htmlFor="edit-plan-durationDays">Thời lượng (ngày)<input id="edit-plan-durationDays" required type="number" min={1} max={3660} value={days} onChange={event => setDays(event.target.value)} /></label><label className="checkbox-label"><input type="checkbox" checked={active} onChange={event => setActive(event.target.checked)} />Cho phép đăng ký mới</label><div className="button-row"><button className="primary-button" type="submit" disabled={operation.busy}>Lưu gói tập</button><button type="button" onClick={close}>Đóng biểu mẫu</button></div>
  </form></section>
}

export function ConsultationsPage() {
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState('')
  const list = useResource<Page<Consultation>>(`/staff/consultations?status=${status}&page=${page}`)
  const [selected, setSelected] = useState<Consultation | null>(null)
  const operation = useOperation()
  return <><div className="page-heading"><div><p className="eyebrow">Chăm sóc khách hàng</p><h1>Yêu cầu tư vấn</h1><p>Xem thông tin khách để lại và theo dõi tiến độ liên hệ.</p></div></div>
    <section className="staff-panel"><div className="panel-heading"><label htmlFor="consultation-filter">Lọc trạng thái<select id="consultation-filter" value={status} onChange={event => { setStatus(event.target.value); setPage(0); setSelected(null) }}><option value="">Tất cả</option><option value="NEW">Mới</option><option value="CONTACTED">Đã liên hệ</option><option value="CLOSED">Đã xử lý</option></select></label><button type="button" onClick={list.reload}>Tải lại tư vấn</button></div>
      <FormFeedback error={list.error} />{list.loading && <p role="status">Đang tải tư vấn…</p>}{list.data && <>{list.data.items.length === 0 ? <p className="empty-state">Chưa có yêu cầu tư vấn phù hợp.</p> : <div className="table-scroll"><table><thead><tr><th>Khách hàng</th><th>Số điện thoại</th><th>Trạng thái</th><th>Chi tiết</th></tr></thead><tbody>{list.data.items.map(item => <tr key={item.id}><td>{item.fullName}</td><td>{item.phone}</td><td><span className="status-badge">{statusNames[item.status]}</span></td><td><button type="button" onClick={() => setSelected(item)}>Xem yêu cầu</button></td></tr>)}</tbody></table></div>}<Pagination page={page} total={list.data.totalElements} onChange={next => { setPage(next); setSelected(null) }} /></>}
    </section>
    {selected && <section className="staff-panel"><div className="panel-heading"><h2>{selected.fullName}</h2><button type="button" onClick={() => setSelected(null)}>Đóng chi tiết</button></div><dl className="consultation-details"><dt>Số điện thoại</dt><dd>{selected.phone}</dd><dt>Nội dung khách gửi</dt><dd className="preserve-whitespace">{selected.message || 'Không để lại nhu cầu cụ thể.'}</dd></dl>
      <FormFeedback error={operation.error} />{operation.notice && <p className="notice" role="status">{operation.notice}</p>}
      <form onSubmit={event => { event.preventDefault(); const next = String(new FormData(event.currentTarget).get('status')); void operation.run(async () => { const updated = await api<Consultation>(`/staff/consultations/${selected.id}`, 'PATCH', { status: next, version: selected.version }); setSelected(updated); list.reload() }, 'Đã cập nhật trạng thái tư vấn.') }}>
        <label htmlFor="consultation-status">Trạng thái xử lý<select id="consultation-status" name="status" key={`${selected.id}-${selected.version}`} defaultValue={selected.status}><option value="NEW">Mới</option><option value="CONTACTED">Đã liên hệ</option><option value="CLOSED">Đã xử lý</option></select></label><button className="primary-button" type="submit" disabled={operation.busy}>Lưu trạng thái</button>
      </form>
      {Boolean(operation.error) && <button type="button" onClick={() => { setSelected(null); list.reload() }}>Tải lại dữ liệu mới</button>}
    </section>}
  </>
}
