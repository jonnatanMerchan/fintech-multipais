const logger = {
  info: (msg: string, data?: any) => {
    console.log(`${msg}`, data)
  },
  error: (msg: string, error?: any) => {
    console.error(`${msg}`, error)
  },
  warn: (msg: string, data?: any) => {
    console.warn(`${msg}`, data)
  },
  debug: (msg: string, data?: any) => {
    console.log(`${msg}`, data)
  },
}

export default logger
