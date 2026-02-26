export const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePassword = (password: string): boolean => {
  return password.length >= 6
}

export const validateDocument = (doc: string, countryCode: string): boolean => {
  const patterns: Record<string, RegExp> = {
    CO: /^\d{11}$/,
    ES: /^\d{8}[A-Z]$/,
    PT: /^\d{9}$/,
  }

  const pattern = patterns[countryCode]
  return pattern ? pattern.test(doc) : false
}
