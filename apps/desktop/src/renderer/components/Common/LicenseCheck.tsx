import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@krushi-kendra/ui'
import { Button } from '@krushi-kendra/ui'
import { Input } from '@krushi-kendra/ui'
import { Key, AlertTriangle, CheckCircle } from 'lucide-react'

const LicenseCheck: React.FC = () => {
  const [licenseKey, setLicenseKey] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [isValid, setIsValid] = useState(false)
  const [error, setError] = useState('')

  const handleValidateLicense = async () => {
    if (!licenseKey.trim()) {
      setError('Please enter a license key')
      return
    }

    setIsValidating(true)
    setError('')

    try {
      // Mock license validation - in real app, this would call the license service
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate validation result
      if (licenseKey.includes('DEMO') || licenseKey.includes('TEST')) {
        setIsValid(true)
        setError('')
      } else {
        setIsValid(false)
        setError('Invalid license key. Please check and try again.')
      }
    } catch (err) {
      setError('License validation failed. Please try again.')
      setIsValid(false)
    } finally {
      setIsValidating(false)
    }
  }

  const handleRetry = () => {
    setLicenseKey('')
    setIsValid(false)
    setError('')
  }

  if (isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
        <Card className="shadow-xl max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-xl text-green-700">License Valid!</CardTitle>
            <p className="text-sm text-gray-600">Your license has been validated successfully.</p>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={handleRetry} variant="outline" className="w-full">
              Enter Different License
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-white text-2xl font-bold">🌾</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Krushi Kendra</h1>
          <p className="text-gray-600">License Verification Required</p>
        </div>

        {/* License Form */}
        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Key className="h-6 w-6 text-orange-600" />
            </div>
            <CardTitle className="text-xl">Enter License Key</CardTitle>
            <p className="text-sm text-gray-600">Please enter your valid license key to continue</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* License Key Field */}
              <div>
                <label htmlFor="licenseKey" className="block text-sm font-medium text-gray-700 mb-2">
                  License Key
                </label>
                <Input
                  id="licenseKey"
                  type="text"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  placeholder="Enter your license key"
                  leftIcon={<Key className="h-4 w-4" />}
                  required
                  className="pl-10"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleValidateLicense}
                className="w-full"
                loading={isValidating}
                disabled={isValidating}
              >
                {isValidating ? 'Validating...' : 'Validate License'}
              </Button>
            </div>

            {/* Demo License */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Demo License</h4>
              <p className="text-xs text-blue-700 mb-2">For testing purposes, you can use:</p>
              <p className="text-xs text-blue-700 font-mono bg-blue-100 p-2 rounded">
                DEMO-LICENSE-KEY-2024
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Need a license? Contact support@krushikendra.com
          </p>
        </div>
      </div>
    </div>
  )
}

export default LicenseCheck
