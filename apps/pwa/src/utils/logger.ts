import { getEnvironmentConfig } from './environment'

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: Record<string, any>
  error?: Error
  userId?: string
  sessionId?: string
}

class Logger {
  private static instance: Logger
  private logBuffer: LogEntry[] = []
  private maxBufferSize = 100
  private flushInterval: NodeJS.Timeout | null = null

  private constructor() {
    this.startPeriodicFlush()
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  private getLogLevel(): LogLevel {
    const config = getEnvironmentConfig()
    switch (config.LOG_LEVEL) {
      case 'debug': return LogLevel.DEBUG
      case 'info': return LogLevel.INFO
      case 'warn': return LogLevel.WARN
      case 'error': return LogLevel.ERROR
      default: return LogLevel.INFO
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.getLogLevel()
  }

  private formatMessage(entry: LogEntry): string {
    const timestamp = new Date(entry.timestamp).toISOString()
    const levelStr = LogLevel[entry.level]
    const contextStr = entry.context ? ` | ${JSON.stringify(entry.context)}` : ''
    const errorStr = entry.error ? ` | Error: ${entry.error.message}` : ''
    
    return `[${timestamp}] ${levelStr}: ${entry.message}${contextStr}${errorStr}`
  }

  private addToBuffer(entry: LogEntry): void {
    this.logBuffer.push(entry)
    
    if (this.logBuffer.length >= this.maxBufferSize) {
      this.flush()
    }
  }

  private async flush(): Promise<void> {
    if (this.logBuffer.length === 0) return

    const logs = [...this.logBuffer]
    this.logBuffer = []

    try {
      // In production, send to external logging service
      if (getEnvironmentConfig().NODE_ENV === 'production') {
        await this.sendToExternalService(logs)
      } else {
        // In development, log to console
        logs.forEach(entry => {
          console.log(this.formatMessage(entry))
        })
      }
    } catch (error) {
      console.error('Failed to flush logs:', error)
    }
  }

  private async sendToExternalService(logs: LogEntry[]): Promise<void> {
    // Implement external logging service integration
    // Example: Sentry, LogRocket, or custom API
    const config = getEnvironmentConfig()
    
    if (config.API_BASE_URL) {
      try {
        await fetch(`${config.API_BASE_URL}/api/logs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ logs })
        })
      } catch (error) {
        console.error('Failed to send logs to external service:', error)
      }
    }
  }

  private startPeriodicFlush(): void {
    this.flushInterval = setInterval(() => {
      this.flush()
    }, 5000) // Flush every 5 seconds
  }

  debug(message: string, context?: Record<string, any>): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return
    
    this.addToBuffer({
      timestamp: new Date().toISOString(),
      level: LogLevel.DEBUG,
      message,
      context
    })
  }

  info(message: string, context?: Record<string, any>): void {
    if (!this.shouldLog(LogLevel.INFO)) return
    
    this.addToBuffer({
      timestamp: new Date().toISOString(),
      level: LogLevel.INFO,
      message,
      context
    })
  }

  warn(message: string, context?: Record<string, any>): void {
    if (!this.shouldLog(LogLevel.WARN)) return
    
    this.addToBuffer({
      timestamp: new Date().toISOString(),
      level: LogLevel.WARN,
      message,
      context
    })
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    if (!this.shouldLog(LogLevel.ERROR)) return
    
    this.addToBuffer({
      timestamp: new Date().toISOString(),
      level: LogLevel.ERROR,
      message,
      error,
      context
    })
  }

  destroy(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval)
    }
    this.flush()
  }
}

export const logger = Logger.getInstance()

// Error boundary for React components
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public context?: Record<string, any>
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const handleError = (error: Error, context?: Record<string, any>): void => {
  logger.error('Application error occurred', error, context)
  
  // In production, send to error tracking service
  if (getEnvironmentConfig().NODE_ENV === 'production') {
    // Example: Sentry.captureException(error)
    console.error('Error sent to tracking service:', error)
  }
}

export const createErrorBoundary = (error: Error, errorInfo: any): void => {
  logger.error('React error boundary caught error', error, {
    componentStack: errorInfo.componentStack,
    errorInfo
  })
}
