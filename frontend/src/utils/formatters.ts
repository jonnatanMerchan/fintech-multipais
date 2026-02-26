
export function formatCurrency(value: number, currency: string = 'USD'): string {
  if (!value || isNaN(value)) return '$0.00'
  
  const formatter = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return formatter.format(value)
}

export function formatNumber(value: number): string {
  if (!value && value !== 0) return '0'
  if (isNaN(value)) return '0'
  
  return new Intl.NumberFormat('es-ES').format(value)
}


export function formatPercent(value: number): string {
  if (!value && value !== 0) return '0%'
  if (isNaN(value)) return '0%'
  
  return `${value.toFixed(1)}%`
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return 'N/A'
  
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    
    if (isNaN(d.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
  } catch (error) {
    return 'N/A'
  }
}


export function formatDateShort(date: string | Date | null | undefined): string {
  if (!date) return 'N/A'
  
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    
    if (isNaN(d.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('es-ES').format(d)
  } catch (error) {
    return 'N/A'
  }
}


export function formatTime(date: string | Date | null | undefined): string {
  if (!date) return 'N/A'
  
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    
    if (isNaN(d.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(d)
  } catch (error) {
    return 'N/A'
  }
}


export function formatDocument(doc: string | null | undefined, country: string): string {
  if (!doc) return '***'
  
  const shown = Math.min(3, doc.length - 2)
  const hidden = doc.length - shown - 2
  
  return doc.slice(0, shown) + '*'.repeat(Math.max(2, hidden)) + doc.slice(-2)
}


export function formatRatio(value: number | null | undefined): string {
  if (!value && value !== 0) return '0.00x'
  if (isNaN(value)) return '0.00x'
  
  return `${value.toFixed(2)}x`
}


export function getCountryName(code: string | null | undefined): string {
  if (!code) return 'N/A'
  
  const countries: Record<string, string> = {
    CO: 'Colombia',
    ES: 'España',
    PT: 'Portugal',
    IT: 'Italia',
    MX: 'México',
    BR: 'Brasil',
  }
  return countries[code] || code
}


export function getCurrencySymbol(country: string | null | undefined): string {
  if (!country) return '$'
  
  const symbols: Record<string, string> = {
    CO: '$',
    ES: '€',
    PT: '€',
    IT: '€',
    MX: '$',
    BR: 'R$',
  }
  return symbols[country] || '$'
}


export function getStatusLabel(status: string | null | undefined): string {
  if (!status) return 'N/A'
  
  const labels: Record<string, string> = {
    PENDING: 'Pendiente',
    APPROVED: 'Aprobado',
    REJECTED: 'Rechazado',
    REVIEW_REQUIRED: 'En Revisión',
  }
  return labels[status] || status
}


export function getErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    MISSING_COUNTRY: 'Selecciona un país',
    INVALID_COUNTRY: 'País no soportado',
    MISSING_NAME: 'Ingresa tu nombre completo',
    NAME_TOO_SHORT: 'El nombre debe tener al menos 3 caracteres',
    NAME_TOO_LONG: 'El nombre no puede exceder 255 caracteres',
    MISSING_DOC_TYPE: 'Selecciona el tipo de documento',
    INVALID_DOC_TYPE_CO: 'Tipo de documento inválido para Colombia',
    INVALID_DOC_TYPE_ES: 'Tipo de documento inválido para España',
    INVALID_DOC_TYPE_PT: 'Tipo de documento inválido para Portugal',
    INVALID_DOC_TYPE_IT: 'Tipo de documento inválido para Italia',
    INVALID_DOC_TYPE_MX: 'Tipo de documento inválido para México',
    INVALID_DOC_TYPE_BR: 'Tipo de documento inválido para Brasil',
    MISSING_DOCUMENT: 'Ingresa tu documento de identidad',
    INVALID_CC_FORMAT: 'CC debe tener entre 8 y 11 dígitos',
    INVALID_DNI_FORMAT: 'DNI debe tener 8 dígitos y una letra',
    INVALID_NIF_FORMAT: 'NIF debe tener exactamente 9 dígitos',
    INVALID_CF_FORMAT: 'Codice Fiscale inválido',
    INVALID_CURP_FORMAT: 'CURP inválido',
    INVALID_CPF_FORMAT: 'CPF debe tener exactamente 11 dígitos',
    MISSING_AMOUNT: 'Ingresa el monto solicitado',
    INVALID_AMOUNT_FORMAT: 'El monto debe ser un número',
    AMOUNT_TOO_LOW: 'El monto debe ser mayor a 0',
    AMOUNT_TOO_HIGH: 'El monto excede el límite máximo permitido',
    AMOUNT_INCOME_RATIO_HIGH: 'El monto solicitado es muy alto respecto a tu ingreso',
    MISSING_INCOME: 'Ingresa tu ingreso mensual',
    INVALID_INCOME_FORMAT: 'El ingreso debe ser un número',
    INCOME_TOO_LOW: 'El ingreso debe ser mayor a 0',
    APPLICATION_NOT_FOUND: 'Solicitud no encontrada',
    CREATE_ERROR: 'Error al crear la solicitud',
    FIND_ERROR: 'Error al buscar la solicitud',
    FIND_ALL_ERROR: 'Error al listar solicitudes',
    UPDATE_ERROR: 'Error al actualizar la solicitud',
    DELETE_ERROR: 'Error al eliminar la solicitud',
  }
  return messages[code] || code
}
