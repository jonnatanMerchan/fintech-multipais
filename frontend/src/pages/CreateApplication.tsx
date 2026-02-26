import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../hooks/useApp'
import { MainLayout } from '../layouts/MainLayout'
import { COUNTRIES } from '../utils/constants'
import { formatCurrency, getCurrencySymbol } from '../utils/formatters'
import { ICreateApplicationPayload } from '../types'

interface ValidationError {
  field: string
  message: string
  code: string
}

export const CreateApplication = () => {
  const navigate = useNavigate()
  const { create, loading } = useApp()
  const [formData, setFormData] = useState<ICreateApplicationPayload>({
    country_code: 'CO',
    full_name: '',
    document_type: 'CC',
    identity_document: '',
    requested_amount: 0,
    monthly_income: 0,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, ValidationError>>({})
  const [apiErrors, setApiErrors] = useState<ValidationError[]>([])

  const documentTypes: Record<string, Record<string, string>> = {
    CO: { CC: 'Cédula de Ciudadanía' },
    ES: { DNI: 'DNI', NIF: 'NIF' },
    PT: { NIF: 'NIF' },
    IT: { CF: 'Codice Fiscale' },
    MX: { CURP: 'CURP' },
    BR: { CPF: 'CPF' },
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'requested_amount' || name === 'monthly_income'
          ? parseFloat(value) || 0
          : value,
    }))

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const countryCode = e.target.value
    const availableTypes = Object.keys(documentTypes[countryCode] || {})
    setFormData((prev) => ({
      ...prev,
      country_code: countryCode,
      document_type: availableTypes[0] || '',
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiErrors([])
    setFieldErrors({})

    try {
      await create(formData as any)
      navigate('/applications')
    } catch (err: any) {
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        const errors = err.response.data.errors
        
        const fieldErrorsMap: Record<string, ValidationError> = {}
        const otherErrors: ValidationError[] = []

        errors.forEach((error: ValidationError) => {
          if (error.field && error.field !== 'general') {
            fieldErrorsMap[error.field] = error
          } else {
            otherErrors.push(error)
          }
        })

        setFieldErrors(fieldErrorsMap)
        setApiErrors(otherErrors)
      } else {
        setApiErrors([
          {
            field: 'general',
            message: err.response?.data?.error || 'Error al crear la solicitud',
            code: 'UNKNOWN_ERROR',
          },
        ])
      }
    }
  }

  const currentDocTypes = documentTypes[formData.country_code] || {}
  const currencySymbol = getCurrencySymbol(formData.country_code)

  const ratio = formData.monthly_income > 0 
    ? (formData.requested_amount / formData.monthly_income).toFixed(2)
    : '0.00'

  return (
    <MainLayout>
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <div className="mb-10">
            <button
              onClick={() => navigate('/applications')}
              className="text-blue-600 hover:text-blue-700 font-semibold mb-4"
            >
              ← Volver
            </button>
            <h1 className="text-4xl font-bold text-gray-900">Nueva Solicitud</h1>
            <p className="text-gray-600 mt-2">Completa el formulario para solicitar tu crédito</p>
          </div>

          {apiErrors.length > 0 && (
            <div className="mb-8 p-4 bg-red-50 border border-red-300 rounded-xl">
              <h3 className="font-semibold text-red-900 mb-3">Errores al crear solicitud:</h3>
              <ul className="space-y-2">
                {apiErrors.map((error, idx) => (
                  <li key={idx} className="text-red-700 text-sm">
                    • {error.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
            <form onSubmit={handleSubmit} className="space-y-10">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
                  Información Personal
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.full_name
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                      placeholder="Juan Pérez García"
                    />
                    {fieldErrors.full_name && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.full_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      País *
                    </label>
                    <select
                      name="country_code"
                      value={formData.country_code}
                      onChange={handleCountryChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.country_code
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                    >
                      {Object.entries(COUNTRIES).map(([code, name]) => (
                        <option key={code} value={code}>
                          {name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.country_code && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.country_code.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Tipo de Documento *
                    </label>
                    <select
                      name="document_type"
                      value={formData.document_type}
                      onChange={handleChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.document_type
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                    >
                      {Object.entries(currentDocTypes).map(([type, label]) => (
                        <option key={type} value={type}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.document_type && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.document_type.message}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Número de Documento *
                    </label>
                    <input
                      type="text"
                      name="identity_document"
                      value={formData.identity_document}
                      onChange={handleChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.identity_document
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                      placeholder="1234567890"
                    />
                    {fieldErrors.identity_document && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.identity_document.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-200">
                  Información Financiera
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Monto Solicitado ({currencySymbol}) *
                    </label>
                    <input
                      type="number"
                      name="requested_amount"
                      value={formData.requested_amount || ''}
                      onChange={handleChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.requested_amount
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                      placeholder="50000"
                      min="0"
                      step="100"
                    />
                    {fieldErrors.requested_amount && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.requested_amount.message}
                      </p>
                    )}
                    {formData.requested_amount > 0 && (
                      <p className="text-blue-600 text-sm mt-2">
                        {formatCurrency(formData.requested_amount, formData.country_code === 'BR' ? 'BRL' : formData.country_code === 'CO' ? 'COP' : formData.country_code === 'MX' ? 'MXN' : 'EUR')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Ingreso Mensual ({currencySymbol}) *
                    </label>
                    <input
                      type="number"
                      name="monthly_income"
                      value={formData.monthly_income || ''}
                      onChange={handleChange}
                      disabled={loading}
                      className={`
                        w-full px-4 py-3 text-base
                        border-2 rounded-xl
                        focus:outline-none focus:ring-0
                        disabled:bg-gray-100
                        transition-all
                        ${fieldErrors.monthly_income
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-blue-600'
                        }
                      `}
                      placeholder="5000"
                      min="0"
                      step="100"
                    />
                    {fieldErrors.monthly_income && (
                      <p className="text-red-600 text-sm mt-2 font-medium">
                        {fieldErrors.monthly_income.message}
                      </p>
                    )}
                    {formData.monthly_income > 0 && (
                      <p className="text-blue-600 text-sm mt-2">
                        {formatCurrency(formData.monthly_income, formData.country_code === 'BR' ? 'BRL' : formData.country_code === 'CO' ? 'COP' : formData.country_code === 'MX' ? 'MXN' : 'EUR')}
                      </p>
                    )}
                  </div>
                </div>

                {formData.requested_amount > 0 && formData.monthly_income > 0 && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-blue-600 font-medium">Ratio Solicitud/Ingreso</p>
                        <p className="text-2xl font-bold text-blue-900 mt-1">{ratio}x</p>
                        <p className="text-xs text-blue-600 mt-1">
                          Solicitando {ratio}x tu ingreso mensual
                        </p>
                      </div>
                      {parseFloat(ratio) > 10 && (
                        <div className="text-right">
                          <p className="text-xs font-semibold text-orange-600">⚠️ Muy alto</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => navigate('/applications')}
                  disabled={loading}
                  className="
                    px-6 py-3
                    bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold rounded-xl
                    transition-colors
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="
                    flex-1 py-3
                    bg-gradient-to-r from-blue-600 to-blue-700
                    hover:from-blue-700 hover:to-blue-800
                    text-white font-bold rounded-xl
                    transition-all
                    disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center justify-center gap-2
                  "
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creando solicitud...
                    </>
                  ) : (
                    'Crear Solicitud'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
