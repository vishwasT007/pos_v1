import React, { Suspense, lazy } from 'react'
import { ProductsErrorBoundary } from './components/ProductsErrorBoundary'
import { logger } from '../../../utils/logger'
import { getEnvironmentConfig } from '../../../config/environment'

// Lazy load components for better performance
const ProductsContent = lazy(() => import('./ProductsContent'))
const LoadingSpinner = lazy(() => import('../../../components/LoadingSpinner/LoadingSpinner'))

// Loading component
const ProductsLoading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading Products...</p>
    </div>
  </div>
)

// Error fallback component
const ProductsErrorFallback = ({ error, retry }: { error?: Error; retry?: () => void }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      
      <div className="mt-4 text-center">
        <h3 className="text-lg font-medium text-gray-900">Products Module Error</h3>
        <p className="mt-2 text-sm text-gray-500">
          Unable to load the Products module. Please try again.
        </p>
        
        {error && process.env.NODE_ENV === 'development' && (
          <details className="mt-4 text-left">
            <summary className="cursor-pointer text-sm font-medium text-gray-700">
              Error Details
            </summary>
            <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-gray-800">
              {error.message}
            </div>
          </details>
        )}
      </div>
      
      <div className="mt-6">
        <button
          onClick={retry}
          className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Retry
        </button>
      </div>
    </div>
  </div>
)

const Products: React.FC = () => {
  const config = getEnvironmentConfig()
  
  // Log module initialization
  React.useEffect(() => {
    logger.info('Products module mounted', {
      environment: config.NODE_ENV,
      timestamp: new Date().toISOString()
    })
  }, [config.NODE_ENV])

  const handleError = (error: Error, errorInfo: any) => {
    logger.error('Products module error caught by boundary', error, {
      errorInfo,
      module: 'Products',
      environment: config.NODE_ENV
    })
  }

  return (
    <ProductsErrorBoundary
      fallback={<ProductsErrorFallback />}
      onError={handleError}
    >
      <Suspense fallback={<ProductsLoading />}>
        <ProductsContent />
      </Suspense>
    </ProductsErrorBoundary>
  )
}

export default Products
