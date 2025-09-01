import React, { createContext, useContext, useState, ReactNode } from 'react'

interface AuthContextType {
  user: any | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: any) => Promise<any>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  const login = async (credentials: any) => {
    setIsLoading(true)
    // Mock login logic
    await new Promise(resolve => setTimeout(resolve, 1000))
    const mockUser = { id: '1', name: 'Admin User', role: 'ADMIN' }
    setUser(mockUser)
    setIsLoading(false)
    return { success: true, user: mockUser }
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  )
}
