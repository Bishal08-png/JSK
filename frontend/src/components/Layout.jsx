import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useTheme } from '../context/useTheme'
import Sidebar from './Sidebar'
import { Menu, Moon, Sun } from 'lucide-react'
import { business } from '../config/business'

const krishnaImageUrl = 'https://images.pexels.com/photos/36887683/pexels-photo-36887683.jpeg'

const pageTitles = {
  '/admin/dashboard': 'Dashboard',
  '/admin/inventory': 'Inventory Management',
  '/admin/billing': 'Billing & POS',
  '/admin/history': 'Sales History',
  '/admin/profile': 'Admin Profile',
  '/products': 'Product Catalog',
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()
  const { isDark, toggleDarkMode } = useTheme()
  const location = useLocation()
  const title = pageTitles[location.pathname] || business.initials
  const displayName = user?.name || `${business.initials} Admin`
  const isAdmin = user?.role?.toLowerCase() === 'admin'

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <main className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <h1 className="topbar-title">{title}</h1>
          </div>
          <div className="topbar-user">
            {isAdmin && (
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={toggleDarkMode}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? <Sun size={13} /> : <Moon size={13} />}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
            )}
            <div className="avatar">
              <img src={user?.dp || krishnaImageUrl} alt={displayName} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />
            </div>
            <div className="user-info" style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.75)', textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
        <footer className="app-footer">
          <strong>{business.name}</strong>
          <span style={{ textAlign: 'right' }}>
            {business.address}<br />
            Phone: +91 8910851289
          </span>
        </footer>
      </main>
    </div>
  )
}
