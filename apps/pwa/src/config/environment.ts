interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test'
  API_BASE_URL: string
  DATABASE_NAME: string
  DATABASE_VERSION: number
  ENABLE_ANALYTICS: boolean
  ENABLE_LOGGING: boolean
  LOG_LEVEL: 'debug' | 'info' | 'warn' | 'error'
  MAX_CACHE_SIZE: number
  BACKUP_ENABLED: boolean
  ENCRYPTION_ENABLED: boolean
  SESSION_TIMEOUT: number
  RATE_LIMIT_ENABLED: boolean
  DEBUG_MODE: boolean
}

const validateEnvironment = (config: Partial<EnvironmentConfig>): EnvironmentConfig => {
  const requiredFields: (keyof EnvironmentConfig)[] = [
    'NODE_ENV',
    'API_BASE_URL',
    'DATABASE_NAME',
    'DATABASE_VERSION'
  ]

  for (const field of requiredFields) {
    if (!config[field]) {
      throw new Error(`Missing required environment variable: ${field}`)
    }
  }

  return config as EnvironmentConfig
}

export const getEnvironmentConfig = (): EnvironmentConfig => {
  const config: Partial<EnvironmentConfig> = {
    NODE_ENV: (import.meta.env.VITE_NODE_ENV as EnvironmentConfig['NODE_ENV']) || 'development',
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
    DATABASE_NAME: import.meta.env.VITE_DATABASE_NAME || 'krushi-kendra-prod',
    DATABASE_VERSION: parseInt(import.meta.env.VITE_DATABASE_VERSION || '1'),
    ENABLE_ANALYTICS: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    ENABLE_LOGGING: import.meta.env.VITE_ENABLE_LOGGING !== 'false',
    LOG_LEVEL: (import.meta.env.VITE_LOG_LEVEL as EnvironmentConfig['LOG_LEVEL']) || 'info',
    MAX_CACHE_SIZE: parseInt(import.meta.env.VITE_MAX_CACHE_SIZE || '50'),
    BACKUP_ENABLED: import.meta.env.VITE_BACKUP_ENABLED === 'true',
    ENCRYPTION_ENABLED: import.meta.env.VITE_ENCRYPTION_ENABLED === 'true',
    SESSION_TIMEOUT: parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '3600000'), // 1 hour
    RATE_LIMIT_ENABLED: import.meta.env.VITE_RATE_LIMIT_ENABLED !== 'false',
    DEBUG_MODE: import.meta.env.VITE_DEBUG_MODE === 'true'
  }

  return validateEnvironment(config)
}

export const isProduction = (): boolean => {
  return getEnvironmentConfig().NODE_ENV === 'production'
}

export const isDevelopment = (): boolean => {
  return getEnvironmentConfig().NODE_ENV === 'development'
}

export const isTest = (): boolean => {
  return getEnvironmentConfig().NODE_ENV === 'test'
}
