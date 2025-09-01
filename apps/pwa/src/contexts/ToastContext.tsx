import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import Toast, { ToastType } from '../components/Toast'

interface ToastContextType {
  showToast: (type: ToastType, title: string, message?: string, options?: ToastOptions) => void
  showSuccess: (title: string, message?: string, options?: ToastOptions) => void
  showError: (title: string, message?: string, options?: ToastOptions) => void
  showWarning: (title: string, message?: string, options?: ToastOptions) => void
  showInfo: (title: string, message?: string, options?: ToastOptions) => void
  clearToasts: () => void
}

interface ToastOptions {
  duration?: number
  persistent?: boolean
}

interface ToastItem {
  id: string
  type: ToastType
  title: string
  message?: string
  duration: number
  persistent: boolean
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

interface ToastProviderProps {
  children: ReactNode
  maxToasts?: number
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ 
  children, 
  maxToasts = 5 
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newToast = { ...toast, id }

    setToasts(prev => {
      const updated = [newToast, ...prev]
      // Keep only the most recent toasts
      return updated.slice(0, maxToasts)
    })
  }, [maxToasts])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  const showToast = useCallback((
    type: ToastType, 
    title: string, 
    message?: string, 
    options: ToastOptions = {}
  ) => {
    const { duration = 5000, persistent = false } = options
    addToast({ type, title, message, duration, persistent })
  }, [addToast])

  const showSuccess = useCallback((title: string, message?: string, options?: ToastOptions) => {
    showToast('success', title, message, options)
  }, [showToast])

  const showError = useCallback((title: string, message?: string, options?: ToastOptions) => {
    showToast('error', title, message, options)
  }, [showToast])

  const showWarning = useCallback((title: string, message?: string, options?: ToastOptions) => {
    showToast('warning', title, message, options)
  }, [showToast])

  const showInfo = useCallback((title: string, message?: string, options?: ToastOptions) => {
    showToast('info', title, message, options)
  }, [showToast])

  const clearToasts = useCallback(() => {
    setToasts([])
  }, [])

  const contextValue: ToastContextType = {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    clearToasts
  }

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            id={toast.id}
            type={toast.type}
            title={toast.title}
            message={toast.message}
            duration={toast.duration}
            persistent={toast.persistent}
            onClose={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
