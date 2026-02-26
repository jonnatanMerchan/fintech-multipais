import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import { useLiveApplications } from '../hooks/useLiveApplications'
import { formatNumber, getCountryName, getStatusLabel } from '../utils/formatters'
import { IApplication } from '../types'
import { COUNTRIES } from '../utils/constants'

export const ApplicationsList = () => {
  const navigate = useNavigate()
  const { apps = [], loading } = useLiveApplications()
  const [filteredApps, setFilteredApps] = useState<IApplication[]>([])
  const [filters, setFilters] = useState({
    country: '',
    status: '',
  })

  useEffect(() => {
    if (!apps || !Array.isArray(apps)) {
      setFilteredApps([])
      return
    }

    let filtered = [...apps]

    if (filters.country) {
      filtered = filtered.filter((app) => app.country_code === filters.country)
    }

    if (filters.status) {
      filtered = filtered.filter((app) => app.status === filters.status)
    }

    setFilteredApps(filtered)
  }, [apps, filters])

  return (
    <MainLayout>
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start mb-10">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Solicitudes</h1>
              <p className="text-gray-600 mt-2">Gestiona todas tus solicitudes de crédito</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">País</label>
                <select
                  value={filters.country}
                  onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos los países</option>
                  {Object.entries(COUNTRIES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Estado</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Todos los estados</option>
                  <option value="PENDING">Pendiente</option>
                  <option value="APPROVED">Aprobado</option>
                  <option value="REVIEW_REQUIRED">En Revisión</option>
                  <option value="REJECTED">Rechazado</option>
                </select>
              </div>
              <div className="flex items-end">
                <div className="text-sm text-gray-600">
                  Mostrando <strong>{filteredApps.length}</strong> de <strong>{apps.length}</strong> solicitudes
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Cargando solicitudes...</div>
            ) : filteredApps.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-500 mb-4">No hay solicitudes</p>
                <button
                  onClick={() => navigate('/applications/create')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Crear Primera Solicitud
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Nombre</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">País</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Monto</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Ingreso</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Risk Score</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Estado</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.map((app) => (
                      <tr
                        key={app.id}
                        className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/applications/${app.id}`)}
                      >
                        <td className="px-8 py-4">
                          <p className="font-semibold text-gray-900">{app.full_name}</p>
                          <p className="text-xs text-gray-500">ID: {app.id}</p>
                        </td>
                        <td className="px-8 py-4">
                          <span className="text-gray-600 font-medium">{getCountryName(app.country_code)}</span>
                        </td>
                        <td className="px-8 py-4">
                          <span className="font-semibold text-gray-900">
                            ${formatNumber(Math.round(app.requested_amount))}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <span className="text-gray-600">
                            ${formatNumber(Math.round(app.monthly_income))}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <span className={`font-bold text-lg ${
                            app.risk_score === undefined || app.risk_score === null
                              ? 'text-gray-500'
                              : app.risk_score < 30
                              ? 'text-green-600'
                              : app.risk_score < 50
                              ? 'text-yellow-600'
                              : app.risk_score < 75
                              ? 'text-orange-600'
                              : 'text-red-600'
                          }`}>
                            {app.risk_score !== undefined && app.risk_score !== null
                              ? `${Math.round(app.risk_score)}%`
                              : '⏳'}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            app.status === 'APPROVED'
                              ? 'bg-green-100 text-green-700'
                              : app.status === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : app.status === 'REVIEW_REQUIRED'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {getStatusLabel(app.status)}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/applications/${app.id}`)
                            }}
                            className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                          >
                            Ver →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
