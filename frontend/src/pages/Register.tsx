import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

export const Register = () => {
  const navigate = useNavigate()
  const { setAuth, token } = useAuthStore()
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      navigate('/dashboard', { replace: true })
    }
  }, [token, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormErrors({})
    setLoading(true)

    const errors: Record<string, string> = {}
    if (!formData.full_name.trim()) errors.full_name = 'Nombre requerido'
    if (!formData.email) errors.email = 'Email requerido'
    if (!formData.password) errors.password = 'Contraseña requerida'
    if (formData.password.length < 6) errors.password = 'Mínimo 6 caracteres'
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden'
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      setLoading(false)
      return
    }

    try {
      const response = await api.post('/auth/register', {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
      })

      const { user, token } = response.data.data
      setAuth(user, token)
      setFormData({ full_name: '', email: '', password: '', confirmPassword: '' })
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Error al registrarse'
      setFormErrors({ submit: errorMsg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen w-full bg-white">
      <div className="flex flex-col lg:flex-row min-h-screen ">

        <section className="hidden lg:flex lg:w-[48%] bg-gradient-to-br from-sky-100 via-sky-100 to-sky-50">
          <div className="w-full max-w-2xl flex flex-col h-full">

            <header className="flex items-center gap-4" style={{ marginTop: '40px', marginLeft: '40px' }}>
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white font-black text-xl">F</span>
              </div>
              <h1 className="font-black text-2xl text-gray-900">Fintech</h1>
            </header>

            <div className="flex-1 flex flex-col justify-center" style={{ paddingLeft: '40px' }}>

              <h2 className="text-5xl font-black text-gray-900 leading-tight mb-8">
                Comienza tu viaje financiero
              </h2>

              <ul className="flex flex-col gap-6">
                {[
                  {
                    title: 'Sin trámites engorrosos',
                    desc: 'Registro en 2 minutos con datos básicos',
                  },
                  {
                    title: 'Totalmente seguro',
                    desc: 'Encriptación de extremo a extremo',
                  },
                  {
                    title: 'Tu perfil importa',
                    desc: 'Recibes ofertas personalizadas',
                  },
                ].map((item, index) => (
                  <li key={index} className="flex gap-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white">
                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

            </div>
          </div>
        </section>

        <section className="w-full lg:w-[52%] flex items-center justify-center px-12 lg:px-32 py-8 lg:py-0 bg-white">
          <div className="w-full max-w-sm">
            <div style={{ marginBottom: '28px' }}>
              <h2 className="text-3xl font-black text-gray-900" style={{ marginBottom: '4px' }}>
                Crear Cuenta
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Únete a Fintech en segundos
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div style={{ marginBottom: '30px' }}>
                <label htmlFor="full_name" className="block text-sm font-bold text-gray-900" style={{ marginBottom: '10px' }}>
                  Nombre Completo
                </label>
                <input
                  id="full_name"
                  type="text"
                  name="full_name"
                  aria-required="true"
                  aria-invalid={!!formErrors.full_name}
                  value={formData.full_name}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Juan Pérez"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b-2 border-gray-300 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-0 transition-colors disabled:bg-transparent disabled:cursor-not-allowed"
                  style={{
                    borderBottomColor: formErrors.full_name ? '#ef4444' : '#d1d5db',
                  }}
                />
                {formErrors.full_name && (
                  <p className="text-red-600 text-xs font-medium" style={{ marginTop: '4px' }}>
                    {formErrors.full_name}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label htmlFor="email" className="block text-sm font-bold text-gray-900" style={{ marginBottom: '10px' }}>
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  aria-required="true"
                  aria-invalid={!!formErrors.email}
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="tu@email.com"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b-2 border-gray-300 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-0 transition-colors disabled:bg-transparent disabled:cursor-not-allowed"
                  style={{
                    borderBottomColor: formErrors.email ? '#ef4444' : '#d1d5db',
                  }}
                />
                {formErrors.email && (
                  <p className="text-red-600 text-xs font-medium" style={{ marginTop: '4px' }}>
                    {formErrors.email}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label htmlFor="password" className="block text-sm font-bold text-gray-900" style={{ marginBottom: '10px' }}>
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    aria-required="true"
                    aria-invalid={!!formErrors.password}
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="••••••••"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b-2 border-gray-300 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-0 transition-colors disabled:bg-transparent disabled:cursor-not-allowed"
                    style={{
                      borderBottomColor: formErrors.password ? '#ef4444' : '#d1d5db',
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 disabled:opacity-50 transition-colors"
                  >
                    {showPassword ? (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 15c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm0-5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 001 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm7.31-7.31l2.12 2.12c1.04-.835 2.275-1.54 3.69-1.92l-5.81-5.81-2.12 2.12 2.12 2.12z" />
                      </svg>
                    )}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-red-600 text-xs font-medium" style={{ marginTop: '4px' }}>
                    {formErrors.password}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label htmlFor="confirmPassword" className="block text-sm font-bold text-gray-900" style={{ marginBottom: '10px' }}>
                  Confirmar Contraseña
                </label>
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  aria-required="true"
                  aria-invalid={!!formErrors.confirmPassword}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="••••••••"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b-2 border-gray-300 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-0 transition-colors disabled:bg-transparent disabled:cursor-not-allowed"
                  style={{
                    borderBottomColor: formErrors.confirmPassword ? '#ef4444' : '#d1d5db',
                  }}
                />
                {formErrors.confirmPassword && (
                  <p className="text-red-600 text-xs font-medium" style={{ marginTop: '4px' }}>
                    {formErrors.confirmPassword}
                  </p>
                )}
              </div>

              {formErrors.submit && (
                <div className="p-3 bg-red-50 border border-red-300 rounded-lg" style={{ marginBottom: '12px' }}>
                  <p className="text-red-700 text-xs font-semibold">{formErrors.submit}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Registrando...</span>
                  </>
                ) : (
                  <span>Crear Cuenta</span>
                )}
              </button>
            </form>

            <div className="flex items-center gap-3" style={{ margin: '24px 0' }}>
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-xs text-gray-500 font-medium">o</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            <div className="text-center" style={{ marginBottom: '24px' }}>
              <p className="text-gray-700 text-sm" style={{ marginBottom: '6px' }}>
                ¿Ya tienes cuenta?
              </p>
              <Link
                to="/login"
                className="text-blue-600 font-bold hover:text-blue-700 transition-colors text-sm"
              >
                Inicia sesión
              </Link>
            </div>

            <footer style={{ marginTop: '16px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
              <p className="text-center text-gray-500 text-xs">
                © 2026 Fintech. Plataforma segura de créditos.
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  )
}