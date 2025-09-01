import React, { createContext, useContext, useState, ReactNode } from 'react'

interface LicenseContextType {
  license: any | null
  isLicenseValid: boolean
  isLoading: boolean
  validateLicense: (licenseKey: string) => Promise<any>
  resetLicense: () => void
}

const LicenseContext = createContext<LicenseContextType | undefined>(undefined)

export const useLicense = () => {
  const context = useContext(LicenseContext)
  if (context === undefined) {
    throw new Error('useLicense must be used within a LicenseProvider')
  }
  return context
}

interface LicenseProviderProps {
  children: ReactNode
}

export const LicenseProvider: React.FC<LicenseProviderProps> = ({ children }) => {
  const [license, setLicense] = useState<any>(null)
  const [isLicenseValid, setIsLicenseValid] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const validateLicense = async (licenseKey: string) => {
    setIsLoading(true)
    // Mock license validation
    await new Promise(resolve => setTimeout(resolve, 1000))
    const mockLicense = { key: licenseKey, valid: true, expiresAt: '2025-12-31' }
    setLicense(mockLicense)
    setIsLicenseValid(true)
    setIsLoading(false)
    return { success: true, license: mockLicense }
  }

  const resetLicense = () => {
    setLicense(null)
    setIsLicenseValid(false)
  }

  return (
    <LicenseContext.Provider value={{
      license,
      isLicenseValid,
      isLoading,
      validateLicense,
      resetLicense
    }}>
      {children}
    </LicenseContext.Provider>
  )
}
