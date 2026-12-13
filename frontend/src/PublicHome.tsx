import { useEffect, useRef, useState, type FormEvent } from 'react'
import { api, type SiteContent } from './services/api'
import { FormFeedback } from './components/FormFeedback'

export default function PublicHome() {
  const [content, setContent] = useState<SiteContent | null>(null)
  const [contentError, setContentError] = useState<unknown>(null)
  const [reload, setReload] = useState(0)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({ fullName: '', phone: '', message: '', consent: false })
  const pendingRequest = useRef<{ fingerprint: string; requestId: string } | null>(null)
  const lock = useRef(false)
  useEffect(() => {
    let active = true
    setContentError(null)
    api<SiteContent>('/public/site-content').then(result => { if (active) setContent(result) }).catch(failure => { if (active) setContentError(failure) })
    return () => { active = false }
  }, [reload])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lock.current || !content) return
    lock.current = true; setBusy(true); setError(null)
    const payload = { ...form, consentVersion: content.consentVersion }
    const fingerprint = JSON.stringify(payload)
    if (!pendingRequest.current || pendingRequest.current.fingerprint !== fingerprint) pendingRequest.current = { fingerprint, requestId: crypto.randomUUID() }
    try {
      await api('/public/consultations', 'POST', { ...payload, requestId: pendingRequest.current.requestId })
      setSuccess(true)
    } catch (failure) { setError(failure) }
    finally { lock.current = false; setBusy(false) }
  }

  return <div className="site-shell">
    <a className="skip-link" href="#main">Đến nội dung chính</a>
    <header className="site-header">
      <a className="wordmark" href="/" aria-label="Dino Fitness — Trang đầu">dino<span>fitness</span><i aria-hidden="true">.</i></a>
      <nav className="public-nav" aria-label="Điều hướng chính"><a href="#club">Về CLB</a><a href="#consultation">Nhận tư vấn</a><a href="/staff/login">Nhân viên</a></nav>
    </header>
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy"><p className="eyebrow">Bắt đầu từ chính bạn</p><h1 id="hero-title">Dino Fitness<span>Chuyển động.<br />Từng ngày.</span></h1>
          <p className="hero-description">{content?.introduction ?? 'Khám phá Dino Fitness và bắt đầu hành trình tập luyện của bạn.'}</p>
          <a className="primary-link" href="#consultation">Nhận tư vấn tập luyện <span aria-hidden="true">↗</span></a>
          <p className="preview-note">Trao đổi trực tiếp với CLB để xác nhận dịch vụ, lịch tập và gói phù hợp.</p>
        </div>
        <div className="hero-art" aria-hidden="true"><span className="art-caption">DINO / FITNESS</span><div className="weight-plate"><div className="plate-inner"><div className="plate-core" /></div></div></div>
      </section>
      <section className="club-section" id="club" aria-labelledby="club-title">
        <div className="section-intro"><p className="eyebrow">Khám phá CLB</p><h2 id="club-title">Một nhịp sống<br />năng động hơn.</h2><p>Cùng tìm hiểu Dino Fitness qua những hình ảnh được chia sẻ từ fanpage của CLB.</p>
          <a className="text-link" href="https://www.facebook.com/dinofitnessvn" target="_blank" rel="noreferrer">Ghé thăm fanpage Dino Fitness ↗</a>
        </div>
        <div>
          {Boolean(contentError) && <><FormFeedback error={contentError} /><button type="button" onClick={() => setReload(value => value + 1)}>Tải lại thông tin CLB</button></>}
          <div className="club-gallery">{content?.gallery?.map(image => <figure key={image.src}>
            <a href={image.src} target="_blank" rel="noreferrer" aria-label={`Xem ảnh: ${image.alt}`}><img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" /></a>
            <figcaption>{image.caption}</figcaption>
          </figure>)}</div>
          <p className="photo-note">Ảnh tư liệu truyền thông do chủ dự án cung cấp từ fanpage. Ưu đãi trong ảnh thuộc chương trình cũ, không phải bảng giá hiện hành. Vui lòng liên hệ CLB để xác nhận.</p>
        </div>
      </section>
      <section className="connection-section consultation-section" id="consultation" aria-labelledby="consultation-title">
        <div className="section-intro"><p className="eyebrow">Cùng bắt đầu</p><h2 id="consultation-title">Bạn có mục tiêu.<br />Hãy cùng trao đổi.</h2><p>Để lại thông tin để nhân viên Dino Fitness liên hệ tư vấn. Chưa cần tài khoản và không phát sinh đăng ký gói tập từ biểu mẫu này.</p></div>
        <div className="consultation-card">
          {success ? <div className="success-panel" role="status"><span className="success-icon" aria-hidden="true">✓</span><h3>Đã tiếp nhận yêu cầu tư vấn</h3><p>Cảm ơn bạn đã quan tâm Dino Fitness. Thông tin của bạn đã được lưu để nhân viên liên hệ.</p></div>
            : <form onSubmit={submit} aria-label="Yêu cầu tư vấn">
              <FormFeedback error={error} prefix="consult-" />
              <label htmlFor="consult-fullName">Họ tên<input id="consult-fullName" autoComplete="name" required maxLength={100} value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} /></label>
              <label htmlFor="consult-phone">Số điện thoại<input id="consult-phone" type="tel" autoComplete="tel" required maxLength={30} value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></label>
              <label htmlFor="consult-message">Bạn muốn được tư vấn điều gì? <span className="optional">(tùy chọn)</span><textarea id="consult-message" rows={3} maxLength={1000} value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} /></label>
              <label className="checkbox-label" htmlFor="consult-consent"><input id="consult-consent" type="checkbox" required checked={form.consent} onChange={event => setForm({ ...form, consent: event.target.checked })} /><span>Tôi đồng ý để Dino Fitness lưu thông tin trên và liên hệ với tôi nhằm mục đích tư vấn. Không gửi thông tin sức khỏe hoặc giấy tờ cá nhân.</span></label>
              <button className="primary-button" type="submit" disabled={busy || !content}>{busy ? 'Đang gửi…' : 'Gửi yêu cầu tư vấn'}<span aria-hidden="true">↗</span></button>
              {!content && <p className="photo-note">Đang chờ thông tin CLB. Nếu chưa tải được, vui lòng chọn tải lại ở phần giới thiệu.</p>}
            </form>}
        </div>
      </section>
    </main>
    <footer className="site-footer"><span>Dino Fitness · Chuyển động từng ngày</span><div><a href="/staff/login">Khu vực nhân viên</a><a href="/development">Trạng thái kỹ thuật</a></div></footer>
  </div>
}
