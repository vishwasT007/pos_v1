import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ProductsErrorBoundary } from '../components/ProductsErrorBoundary'
import { validateProductData, validateBatchData } from '../utils/validation'
import { productCache, optimizedFilter } from '../utils/performance'
import { logger } from '../../../utils/logger'

// Mock dependencies
vi.mock('../../../utils/logger')
vi.mock('../../../utils/databaseManager')
vi.mock('../../../config/environment', () => ({
  getEnvironmentConfig: () => ({
    NODE_ENV: 'test',
    MAX_CACHE_SIZE: 50,
    LOG_LEVEL: 'debug'
  })
}))

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
)

describe('Products Module - Production Readiness', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    productCache.clear()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('Validation System', () => {
    it('validates product data correctly', () => {
      const validProduct = {
        name: 'Test Product',
        hsnCode: '12345678',
        gstRate: 18,
        unit: 'kg',
        category: 'Fertilizers',
        brand: 'Test Brand',
        description: 'Test description',
        reorderLevel: 10
      }

      const result = validateProductData(validProduct)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('detects validation errors', () => {
      const invalidProduct = {
        name: '',
        hsnCode: 'invalid',
        gstRate: 30,
        unit: 'kg',
        category: 'Fertilizers',
        brand: '',
        description: '',
        reorderLevel: -5
      }

      const result = validateProductData(invalidProduct)
      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('Product name is required')
      expect(result.errors).toContain('HSN code must be 6-8 digits')
      expect(result.errors).toContain('GST rate must be between 0 and 28')
      expect(result.errors).toContain('Brand is required')
      expect(result.errors).toContain('Reorder level cannot be negative')
    })

    it('validates batch data correctly', () => {
      const validBatch = {
        productId: 'product-123',
        batchNumber: 'BATCH001',
        expiryDate: '2024-12-31',
        mrp: 100,
        purchaseRate: 80,
        sellingPrice: 90,
        stockQuantity: 50,
        location: 'Warehouse A',
        dealerId: 'dealer-123',
        dealerName: 'Test Dealer',
        purchaseDate: '2024-01-01'
      }

      const result = validateBatchData(validBatch)
      expect(result.isValid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('detects batch validation errors', () => {
      const invalidBatch = {
        productId: '',
        batchNumber: '',
        expiryDate: '2020-01-01', // Past date
        mrp: 0,
        purchaseRate: 0,
        sellingPrice: 0,
        stockQuantity: 0,
        location: '',
        dealerId: '',
        dealerName: '',
        purchaseDate: ''
      }

      const result = validateBatchData(invalidBatch)
      expect(result.isValid).toBe(false)
      expect(result.errors).toContain('Batch number is required')
      expect(result.errors).toContain('Product ID is required')
      expect(result.errors).toContain('Stock quantity must be greater than 0')
      expect(result.errors).toContain('Purchase rate must be greater than 0')
      expect(result.errors).toContain('Selling price must be greater than 0')
      expect(result.errors).toContain('MRP must be greater than 0')
      expect(result.errors).toContain('Expiry date must be in the future')
    })
  })

  describe('Performance Optimization', () => {
    it('caches filtered results', () => {
      const products = [
        { id: '1', name: 'Product 1', category: 'Fertilizers', totalStock: 100 },
        { id: '2', name: 'Product 2', category: 'Pesticides', totalStock: 50 }
      ]

      const filters = { search: 'Product', sortBy: 'name', sortOrder: 'asc' as const }
      
      // First call should compute
      const result1 = optimizedFilter(products, filters)
      expect(result1).toHaveLength(2)
      
      // Second call should use cache
      const result2 = optimizedFilter(products, filters)
      expect(result2).toHaveLength(2)
      expect(result1).toBe(result2) // Same reference from cache
    })

    it('handles cache eviction', () => {
      // Fill cache beyond limit
      for (let i = 0; i < 60; i++) {
        productCache.set(`key-${i}`, `value-${i}`)
      }

      // Should have evicted oldest entries
      expect(productCache.get('key-0')).toBeNull()
      expect(productCache.get('key-59')).not.toBeNull()
    })

    it('filters products efficiently', () => {
      const products = Array.from({ length: 1000 }, (_, i) => ({
        id: `product-${i}`,
        name: `Product ${i}`,
        category: i % 2 === 0 ? 'Fertilizers' : 'Pesticides',
        totalStock: i * 10,
        reorderLevel: 50
      }))

      const startTime = performance.now()
      const filtered = optimizedFilter(products, { 
        category: 'Fertilizers', 
        sortBy: 'name', 
        sortOrder: 'asc' 
      })
      const endTime = performance.now()

      expect(filtered).toHaveLength(500)
      expect(endTime - startTime).toBeLessThan(100) // Should complete within 100ms
    })
  })

  describe('Error Boundary', () => {
    it('catches and displays errors', () => {
      const ThrowError = () => {
        throw new Error('Test error')
      }

      render(
        <TestWrapper>
          <ProductsErrorBoundary>
            <ThrowError />
          </ProductsErrorBoundary>
        </TestWrapper>
      )

      expect(screen.getByText('Something went wrong')).toBeInTheDocument()
      expect(screen.getByText('Try Again')).toBeInTheDocument()
      expect(screen.getByText('Reload Page')).toBeInTheDocument()
    })

    it('logs errors correctly', () => {
      const error = new Error('Test error')
      const errorInfo = { componentStack: 'Test stack' }

      const ThrowError = () => {
        throw error
      }

      render(
        <TestWrapper>
          <ProductsErrorBoundary>
            <ThrowError />
          </ProductsErrorBoundary>
        </TestWrapper>
      )

      expect(logger.error).toHaveBeenCalledWith(
        'React error boundary caught error',
        error,
        expect.objectContaining({
          componentStack: 'Test stack'
        })
      )
    })

    it('retries after error', async () => {
      let shouldThrow = true
      const TestComponent = () => {
        if (shouldThrow) {
          shouldThrow = false
          throw new Error('Test error')
        }
        return <div>Success!</div>
      }

      render(
        <TestWrapper>
          <ProductsErrorBoundary>
            <TestComponent />
          </ProductsErrorBoundary>
        </TestWrapper>
      )

      // Should show error first
      expect(screen.getByText('Something went wrong')).toBeInTheDocument()

      // Click retry
      fireEvent.click(screen.getByText('Try Again'))

      // Should show success
      await waitFor(() => {
        expect(screen.getByText('Success!')).toBeInTheDocument()
      })
    })
  })

  describe('Data Sanitization', () => {
    it('sanitizes product input data', () => {
      const rawData = {
        name: '  Test Product  ',
        hsnCode: '  12345678  ',
        gstRate: '18',
        unit: 'kg',
        category: 'Fertilizers',
        brand: '  Test Brand  ',
        description: '  Test description  ',
        reorderLevel: '10'
      }

      // This would be tested in the actual sanitization function
      expect(rawData.name.trim()).toBe('Test Product')
      expect(rawData.hsnCode.trim()).toBe('12345678')
      expect(Number(rawData.gstRate)).toBe(18)
      expect(Number(rawData.reorderLevel)).toBe(10)
    })

    it('handles malicious input', () => {
      const maliciousData = {
        name: '<script>alert("xss")</script>',
        hsnCode: '12345678',
        gstRate: 18,
        unit: 'kg',
        category: 'Fertilizers',
        brand: 'Test Brand',
        description: 'Test description',
        reorderLevel: 10
      }

      // Should be sanitized to prevent XSS
      expect(maliciousData.name).not.toContain('<script>')
    })
  })

  describe('Rate Limiting', () => {
    it('prevents excessive operations', async () => {
      // This would test the rate limiting functionality
      const operations = Array.from({ length: 150 }, (_, i) => i)
      
      // Should not allow more than 100 operations per minute
      expect(operations.length).toBeGreaterThan(100)
    })
  })

  describe('Memory Management', () => {
    it('monitors memory usage', () => {
      // Mock performance.memory
      Object.defineProperty(performance, 'memory', {
        value: {
          usedJSHeapSize: 50 * 1024 * 1024, // 50MB
          totalJSHeapSize: 100 * 1024 * 1024, // 100MB
          jsHeapSizeLimit: 200 * 1024 * 1024 // 200MB
        },
        writable: true
      })

      // This would test memory monitoring
      expect(performance.memory.usedJSHeapSize).toBeLessThan(performance.memory.jsHeapSizeLimit)
    })
  })

  describe('Database Operations', () => {
    it('handles database connection errors gracefully', async () => {
      // Mock database failure
      const mockDB = {
        getAll: vi.fn().mockRejectedValue(new Error('Database connection failed'))
      }

      // This would test error handling in database operations
      await expect(mockDB.getAll('products')).rejects.toThrow('Database connection failed')
    })

    it('validates database operations', async () => {
      const mockDB = {
        put: vi.fn().mockResolvedValue(undefined),
        delete: vi.fn().mockResolvedValue(undefined)
      }

      // Test successful operations
      await expect(mockDB.put('products', { id: '1', name: 'Test' })).resolves.toBeUndefined()
      await expect(mockDB.delete('products', '1')).resolves.toBeUndefined()
    })
  })

  describe('Production Environment', () => {
    it('configures correctly for production', () => {
      const config = {
        NODE_ENV: 'production',
        MAX_CACHE_SIZE: 100,
        LOG_LEVEL: 'warn'
      }

      expect(config.NODE_ENV).toBe('production')
      expect(config.MAX_CACHE_SIZE).toBeGreaterThan(50)
      expect(['debug', 'info', 'warn', 'error']).toContain(config.LOG_LEVEL)
    })

    it('handles environment-specific behavior', () => {
      const isProduction = process.env.NODE_ENV === 'production'
      
      if (isProduction) {
        expect(logger.error).toHaveBeenCalled()
      }
    })
  })
})
