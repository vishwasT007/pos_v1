import React from 'react'

const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
      <div className="text-center">
        <div className="mx-auto w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <span className="text-white text-4xl font-bold">🌾</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Krushi Kendra</h2>
        <p className="text-gray-600 mb-6">Loading...</p>
        
        {/* Loading spinner */}
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      </div>
    </div>
  )
}

export default LoadingScreen
