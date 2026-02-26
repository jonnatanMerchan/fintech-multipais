import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import api from '../services/api'
import { formatNumber, getCountryName, getStatusLabel } from '../utils/formatters'
import { IApplication } from '../types'

export const Dashboard = () => {
  const navigate = useNavigate()
  const [apps, setApps] = useState<IApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    review: 0,
    rejected: 0,
  })

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true)
        const response = await api.get('/applications')
        const applications = response.data.data || []
        setApps(applications)

        // Calcular estadísticas
        setStats({
          total: applications.length,
          approved: applications.filter((a: IApplication) => a.status === 'APPROVED').length,
          review: applications.filter((a: IApplication) => a.status === 'REVIEW_REQUIRED').length,
          rejected: applications.filter((a: IApplication) => a.status === 'REJECTED').length,
        })
      } catch (error) {
        console.error('Error fetching applications:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  return (
    <MainLayout>
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">Resumen de solicitudes de crédito</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <p className="text-gray-600 text-sm font-medium">Total de Solicitudes</p>
              <p className="text-4xl font-bold text-blue-600 mt-3">{formatNumber(stats.total)}</p>
              <p className="text-xs text-gray-500 mt-2">Todas las solicitudes</p>
            </div>

            <div className="bg-white border border-green-200 rounded-xl p-6 shadow-sm">
              <p className="text-gray-600 text-sm font-medium">Aprobadas</p>
              <p className="text-4xl font-bold text-green-600 mt-3">{formatNumber(stats.approved)}</p>
              <p className="text-xs text-gray-500 mt-2">
                {stats.total > 0 ? ((stats.approved / stats.total) * 100).toFixed(1) : 0}% del total
              </p>
            </div>

            <div className="bg-white border border-yellow-200 rounded-xl p-6 shadow-sm">
              <p className="text-gray-600 text-sm font-medium">En Revisión</p>
              <p className="text-4xl font-bold text-yellow-600 mt-3">{formatNumber(stats.review)}</p>
              <p className="text-xs text-gray-500 mt-2">
                {stats.total > 0 ? ((stats.review / stats.total) * 100).toFixed(1) : 0}% del total
              </p>
            </div>

            <div className="bg-white border border-red-200 rounded-xl p-6 shadow-sm">
              <p className="text-gray-600 text-sm font-medium"> Rechazadas</p>
              <p className="text-4xl font-bold text-red-600 mt-3">{formatNumber(stats.rejected)}</p>
              <p className="text-xs text-gray-500 mt-2">
                {stats.total > 0 ? ((stats.rejected / stats.total) * 100).toFixed(1) : 0}% del total
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Solicitudes Recientes</h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-gray-500">Cargando...</div>
            ) : apps.length === 0 ? (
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
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Risk</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Estado</th>
                      <th className="px-8 py-4 text-left text-sm font-semibold text-gray-900">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apps.slice(0, 10).map((app) => (
                      <tr
                        key={app.id}
                        className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/applications/${app.id}`)}
                      >
                        <td className="px-8 py-4">
                          <p className="font-semibold text-gray-900">{app.full_name}</p>
                        </td>
                        <td className="px-8 py-4">
                          <span className="text-gray-600">{getCountryName(app.country_code)}</span>
                        </td>
                        <td className="px-8 py-4">
                          <span className="font-semibold text-gray-900">
                            ${formatNumber(Math.round(app.requested_amount))}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <span className={`font-semibold ${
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
                              : '—'}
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
