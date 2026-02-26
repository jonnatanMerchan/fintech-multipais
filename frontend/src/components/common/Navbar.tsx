import { useAuthStore } from '../../store/authStore'
import { useNavigate } from 'react-router-dom'

export const Navbar = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">F</span>
          </div>
          <span className="font-bold text-gray-900">Fintech</span>
        </div>

        <div className="flex items-center gap-6">
          <div>
            <p className="text-sm font-semibold text-gray-900">{user?.full_name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Salir
          </button>
        </div>
      </div>
    </nav>
  )
}
