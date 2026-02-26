import { useLocation, Link } from 'react-router-dom'

const items = [
  { path: '/dashboard', label: 'Dashboard', emoji: '📊' },
  { path: '/applications', label: 'Solicitudes', emoji: '📋' },
  { path: '/create', label: 'Nueva Solicitud', emoji: '➕' },
]

export const Sidebar = () => {
  const location = useLocation()

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col border-r border-gray-800">
      <div className="px-6 py-8 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="font-bold">F</span>
          </div>
          <h1 className="font-bold">Fintech</h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {items.map((item) => {
          const active = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors
                ${active 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <span>{item.emoji}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-6 py-4 border-t border-gray-800 text-xs text-gray-400">
        <p>© 2026 Fintech</p>
      </div>
    </aside>
  )
}
