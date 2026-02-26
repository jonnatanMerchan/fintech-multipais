import { useState } from 'react'
import { Link } from 'react-router-dom'

export const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!email) {
      setError('Por favor ingresa tu email')
      setLoading(false)
      return
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      setSubmitted(true)
    } catch (err) {
      setError('Error al procesar tu solicitud')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full bg-white flex items-center justify-center px-6 sm:px-12 lg:px-24">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-16 space-y-6">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-sm">
            <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
            </svg>
          </div>
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-black text-gray-900">Recuperar Contraseña</h1>
            <p className="text-gray-600 text-base leading-relaxed">Te enviaremos instrucciones por email para restablecer tu contraseña</p>
          </div>
        </div>

        {submitted ? (
          <div className="space-y-8">
            <div className="p-6 bg-green-50 border-2 border-green-200 rounded-lg">
              <p className="text-green-700 font-bold mb-3 text-base">✓ Solicitud enviada</p>
              <p className="text-green-600 text-sm leading-relaxed">
                Revisa tu email para las instrucciones de recuperación. Si no ves el email, revisa la carpeta de spam.
              </p>
            </div>
            <Link
              to="/login"
              className="block text-center text-blue-600 font-bold hover:text-blue-700 transition-colors text-base py-2"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <label htmlFor="email" className="block text-sm font-bold text-gray-900">
                Correo Electrónico
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                placeholder="tu@email.com"
                className={`
                  w-full px-0 py-2 text-base bg-transparent
                  border-0 border-b-2 placeholder:text-gray-400
                  focus:outline-none focus:ring-0 transition-colors
                  ${error 
                    ? 'border-red-500 text-red-600' 
                    : 'border-gray-300 focus:border-blue-500'
                  }
                `}
              />
              {error && (
                <p className="text-red-600 text-sm font-medium pt-1">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Enviando...</span>
                </>
              ) : (
                'Enviar Instrucciones'
              )}
            </button>
          </form>
        )}

        <div className="flex items-center gap-3 my-10">
          <div className="flex-1 h-px bg-gray-300" />
          <span className="text-xs text-gray-500 font-medium">o</span>
          <div className="flex-1 h-px bg-gray-300" />
        </div>

        <div className="space-y-6 pt-6 border-t border-gray-200">
          <div className="text-center">
            <Link
              to="/login"
              className="text-blue-600 font-bold hover:text-blue-700 transition-colors text-base"
            >
              Volver al inicio de sesión
            </Link>
          </div>
          <div className="text-center">
            <p className="text-gray-700 text-sm mb-3">¿No tienes cuenta?</p>
            <Link
              to="/register"
              className="text-blue-600 font-bold hover:text-blue-700 transition-colors text-base"
            >
              Regístrate aquí
            </Link>
          </div>
        </div>

        <div className="text-center mt-12 pt-6 border-t border-gray-200">
          <p className="text-gray-500 text-xs font-medium">
            © 2026 Fintech. Plataforma segura de créditos.
          </p>
        </div>
      </div>
    </div>
  )
}