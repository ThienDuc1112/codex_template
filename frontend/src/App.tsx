import PublicHome from './PublicHome'
import StaffApp from './staff/StaffApp'
import BootstrapPreview from './BootstrapPreview'

export default function App() {
  if (window.location.pathname.startsWith('/staff')) return <StaffApp />
  if (window.location.pathname === '/development') return <BootstrapPreview />
  return <PublicHome />
}
