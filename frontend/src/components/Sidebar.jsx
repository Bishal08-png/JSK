import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, Package, Receipt, History,
  ShoppingBag, LogOut, UserRound, X
} from 'lucide-react'
import { business } from '../config/business'

const krishnaImageUrl = 'https://images.pexels.com/photos/36887683/pexels-photo-36887683.jpeg'

export default function Sidebar({ open, setOpen }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const displayName = user?.name || `${business.initials} Admin`

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const adminLinks = [
    { to: '/admin/dashboard', icon: <LayoutDashboard />, label: 'Dashboard' },
    { to: '/admin/inventory', icon: <Package />, label: 'Inventory' },
    { to: '/admin/billing', icon: <Receipt />, label: 'Billing / POS' },
    { to: '/admin/history', icon: <History />, label: 'Sales History' },
    { to: '/admin/profile', icon: <UserRound />, label: 'Profile' },
  ]
  const customerLinks = [
    { to: '/products', icon: <ShoppingBag />, label: 'Product Catalog' },
  ]
  const isAdmin = user?.role?.toLowerCase() === 'admin'
  const links = isAdmin ? adminLinks : customerLinks

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo" style={{ position: 'relative' }}>
          <div className="logo-icon">
            <img src={krishnaImageUrl} alt="Radha Krishna" />
          </div>
          <div>
            <div className="logo-text">{business.initials}</div>
            <div className="logo-sub">{business.name}</div>
          </div>
          {/* Mobile close button */}
          <button
            className="sidebar-close-btn"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {links.map(({ to, icon, label }) => (
            <NavLink
              key={to} to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {icon} {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: '8px 0' }}>
            <div className="avatar">
              <img src={user?.dp || krishnaImageUrl} alt={displayName} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
          </div>
          <button className="nav-item" onClick={handleLogout} style={{ color: '#f87171', width: '100%' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  )
}
