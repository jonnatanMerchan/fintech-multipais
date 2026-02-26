import { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

interface MainLayoutProps {
  children: ReactNode
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const isActive = (path: string) => location.pathname === path

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'Solicitudes', path: '/applications', icon: '📋' },
    { label: 'Nueva Solicitud', path: '/create', icon: '➕' },
  ]

  return (
    <div className="flex h-screen bg-white">
      <aside className="w-80 bg-gray-950 text-white flex flex-col shadow-lg">
        <div className="px-6 py-6 border-b border-gray-700">
          <h1 className="font-black text-lg text-white">Fintech</h1>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold
                transition-all duration-200
                ${isActive(item.path)
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-4 py-6 border-t border-gray-700 space-y-3">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Usuario</p>
            <p className="text-xs text-gray-300 truncate">{user?.email || 'usuario@email.com'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
            </svg>
            Cerrar
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <main className="flex-1 overflow-y-auto bg-white">
          {children}
        </main>
      </div>
    </div>
  )
}