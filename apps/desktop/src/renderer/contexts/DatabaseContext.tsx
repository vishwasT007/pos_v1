import React, { createContext, useContext, useState, ReactNode } from 'react'

interface DatabaseContextType {
  isConnected: boolean
  isLoading: boolean
  connect: () => Promise<any>
  disconnect: () => void
  healthCheck: () => Promise<any>
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined)

export const useDatabase = () => {
  const context = useContext(DatabaseContext)
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider')
  }
  return context
}

interface DatabaseProviderProps {
  children: ReactNode
}

export const DatabaseProvider: React.FC<DatabaseProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const connect = async () => {
    setIsLoading(true)
    // Mock database connection
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsConnected(true)
    setIsLoading(false)
    return { success: true, message: 'Database connected successfully' }
  }

  const disconnect = () => {
    setIsConnected(false)
  }

  const healthCheck = async () => {
    // Mock health check
    await new Promise(resolve => setTimeout(resolve, 500))
    return { success: true, status: 'healthy', timestamp: new Date().toISOString() }
  }

  return (
    <DatabaseContext.Provider value={{
      isConnected,
      isLoading,
      connect,
      disconnect,
      healthCheck
    }}>
      {children}
    </DatabaseContext.Provider>
  )
}
