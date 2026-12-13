import { useEffect, useState } from 'react'
import { checkBackend } from './services/health'

type Connection = 'checking' | 'connected' | 'unavailable'

export default function App() {
  const [connection, setConnection] = useState<Connection>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true
    setConnection('checking')
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    checkBackend(controller.signal)
      .then(() => { if (mounted) setConnection('connected') })
      .catch(() => { if (mounted) setConnection('unavailable') })
      .finally(() => window.clearTimeout(timeout))
    return () => {
      mounted = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  const status = {
    checking: 'Đang kiểm tra kết nối',
    connected: 'Đã kết nối backend',
    unavailable: 'Chưa kết nối được backend',
  }[connection]

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Đến nội dung chính</a>
      <header className="site-header">
        <a className="wordmark" href="#main" aria-label="Dino Fitness — Trang đầu">dino<span>fitness</span><i aria-hidden="true">.</i></a>
        <span className="preview-label"><span aria-hidden="true" />Bản phát triển</span>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Một khởi đầu mới</p>
            <h1 id="hero-title">Dino Fitness<span>Chuyển động.<br />Từng ngày.</span></h1>
            <p className="hero-description">Không gian trực tuyến mới của Dino Fitness đang được xây dựng. Đây là bản xem trước đầu tiên của dự án.</p>
            <a className="primary-link" href="#connection">Xem trạng thái kết nối <span aria-hidden="true">↗</span></a>
            <p className="preview-note">Nội dung, hình ảnh và thông tin phòng tập sẽ được cập nhật sau khi xác nhận.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="art-caption">DINO / FITNESS</span>
            <div className="weight-plate"><div className="plate-inner"><div className="plate-core" /></div></div>
            <span className="art-bottom">Từng bước. Vững vàng hơn.</span>
          </div>
        </section>

        <section className="connection-section" id="connection" aria-labelledby="connection-title">
          <div className="section-intro">
            <p className="eyebrow">Trạng thái hệ thống</p>
            <h2 id="connection-title">Nền tảng cho<br />hành trình phía trước.</h2>
            <p>Kiểm tra kết nối giữa giao diện và backend. Các tính năng tư vấn và quản lý hội viên sẽ được triển khai ở bước tiếp theo.</p>
          </div>
          <div className={`connection-card ${connection}`}>
            <div className="card-heading"><span>Kết nối ứng dụng</span><span className="connection-dot" aria-hidden="true" /></div>
            <p className="connection-status" role="status" aria-live="polite">{status}</p>
            <p className="connection-detail">{connection === 'connected'
              ? 'Giao diện đã nhận phản hồi từ Spring Boot. Kết nối cơ sở dữ liệu đang hoạt động.'
              : connection === 'checking'
                ? 'Đang chờ phản hồi từ dịch vụ. Quá trình này có thể mất vài giây.'
                : 'Hãy kiểm tra backend và PostgreSQL đã chạy, rồi thử lại.'}</p>
            <button type="button" disabled={connection === 'checking'} onClick={() => setAttempt(value => value + 1)}>
              {connection === 'checking' ? 'Đang kiểm tra…' : connection === 'unavailable' ? 'Thử lại kết nối' : 'Kiểm tra lại kết nối'}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>Dino Fitness · Bản xem trước</span>
        <a href="https://www.facebook.com/dinofitnessvn" target="_blank" rel="noreferrer">Theo dõi trên Facebook <span aria-hidden="true">↗</span></a>
      </footer>
    </div>
  )
}
