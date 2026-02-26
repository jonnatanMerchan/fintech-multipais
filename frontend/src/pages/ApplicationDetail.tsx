import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import api from '../services/api'
import socket from '../services/socket'
import {
  formatDate,
  formatRatio,
  getCountryName,
  getStatusLabel,
  getCurrencySymbol,
  formatDocument,
  formatNumber,
} from '../utils/formatters'
import { IApplication } from '../types'

export const ApplicationDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [app, setApp] = useState<IApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true)
        const response = await api.get(`/applications/${id}`)
        setApp(response.data.data)
      } catch (err: any) {
        setError(err.response?.data?.error || 'Error al cargar solicitud')
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchDetail()
  }, [id])

  useEffect(() => {
    const appId = parseInt(id || '0')
    const handleAnyEvent = (event: string, data: any) => {      
      if (event === 'application:updated' && data.id === appId) {
        setApp((prev) => ({
          ...prev,
          ...data,
        }) as IApplication)
      }
    }

    socket.onAny(handleAnyEvent)

    return () => {
      socket.offAny(handleAnyEvent)
    }
  }, [id])

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 border-green-300 text-green-700'
      case 'REJECTED': return 'bg-red-100 border-red-300 text-red-700'
      case 'REVIEW_REQUIRED': return 'bg-yellow-100 border-yellow-300 text-yellow-700'
      case 'PENDING': return 'bg-blue-100 border-blue-300 text-blue-700'
      default: return 'bg-gray-100 border-gray-300 text-gray-700'
    }
  }

  const getRiskColor = (score: number | null | undefined) => {
    if (score === undefined || score === null) return 'text-gray-500'
    if (score < 30) return 'text-green-600'
    if (score < 50) return 'text-yellow-600'
    if (score < 75) return 'text-orange-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </MainLayout>
    )
  }

  if (error || !app) {
    return (
      <MainLayout>
        <div className="p-8 max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <p className="text-red-700 font-semibold">{error || 'Solicitud no encontrada'}</p>
          </div>
          <button
            onClick={() => navigate('/applications')}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Volver
          </button>
        </div>
      </MainLayout>
    )
  }

  const currencySymbol = getCurrencySymbol(app.country_code)
  const ratio = app.monthly_income > 0 ? (app.requested_amount / app.monthly_income).toFixed(2) : '0.00'

  return (
    <MainLayout>
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate('/applications')}
              className="text-blue-600 hover:text-blue-700 font-semibold mb-4"
            >
              ← Volver
            </button>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold text-gray-900">{app.full_name}</h1>
                <p className="text-gray-600 mt-2">Solicitud #{app.id}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-8 mb-8 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-2">Estado</p>
                <div className={`inline-block px-4 py-2 rounded-lg border-2 font-bold ${getStatusColor(app.status)}`}>
                  {getStatusLabel(app.status)}
                </div>
              </div>

              <div>
                <p className="text-gray-600 text-sm font-medium mb-2">Risk Score</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-bold ${getRiskColor(app.risk_score)}`}>
                    {app.risk_score !== undefined && app.risk_score !== null ? Math.round(app.risk_score) : '—'}
                  </span>
                  <span className="text-gray-600">%</span>
                </div>
              </div>

              <div>
                <p className="text-gray-600 text-sm font-medium mb-2">Monto Solicitado</p>
                <p className="text-3xl font-bold text-gray-900">
                  {currencySymbol}{formatNumber(Math.round(app.requested_amount))}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-8 mb-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Información Personal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Nombre Completo</p>
                <p className="text-lg font-semibold text-gray-900">{app.full_name}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">País</p>
                <p className="text-lg font-semibold text-gray-900">{getCountryName(app.country_code)}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Tipo de Documento</p>
                <p className="text-lg font-semibold text-gray-900">{app.document_type}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Número de Documento</p>
                <p className="text-lg font-semibold text-gray-900 font-mono">
                  {formatDocument(app.identity_document, app.country_code)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-8 mb-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Información Financiera</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Ingreso Mensual</p>
                <p className="text-2xl font-bold text-gray-900">
                  {currencySymbol}{formatNumber(Math.round(app.monthly_income))}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Monto Solicitado</p>
                <p className="text-2xl font-bold text-gray-900">
                  {currencySymbol}{formatNumber(Math.round(app.requested_amount))}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Ratio Solicitud/Ingreso</p>
                <p className="text-2xl font-bold text-gray-900">{formatRatio(parseFloat(ratio))}</p>
              </div>
            </div>

            {app.bank_info && (
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Bancaria</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {app.bank_info.totalDebt !== undefined && (
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-1">Deuda Total</p>
                      <p className="text-xl font-bold text-gray-900">
                        {currencySymbol}{formatNumber(Math.round(app.bank_info.totalDebt))}
                      </p>
                    </div>
                  )}
                  {app.bank_info.creditScore !== undefined && (
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-1">Credit Score</p>
                      <p className="text-xl font-bold text-gray-900">
                        {formatNumber(app.bank_info.creditScore)}
                      </p>
                    </div>
                  )}
                  {app.bank_info.accountAge !== undefined && (
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-1">Antigüedad de Cuenta</p>
                      <p className="text-xl font-bold text-gray-900">
                        {app.bank_info.accountAge} años
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Timeline</h2>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-blue-600 rounded-full" />
                  <div className="w-0.5 h-12 bg-gray-300 mt-2" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Solicitud Creada</p>
                  <p className="text-sm text-gray-600">
                    {formatDate(app.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full ${app.status !== 'PENDING' ? 'bg-green-600' : 'bg-gray-300'}`} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Evaluación Completada</p>
                  <p className="text-sm text-gray-600">
                    {app.status !== 'PENDING' ? formatDate(app.updated_at) : 'En proceso...'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
