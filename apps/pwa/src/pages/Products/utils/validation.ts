import { logger, AppError, handleError } from '../../../utils/logger'
import { getEnvironmentConfig } from '../../../config/environment'
import { ProductBatch, ProductWithBatches, ProductFilters, ProductStats, ProductFormData, BatchFormData } from '../types/product.types'

// Validation schemas
export interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings?: string[]
}

export class ProductValidationError extends AppError {
  constructor(message: string, field?: string) {
    super(message, 'VALIDATION_ERROR', { field })
  }
}

export class ProductBusinessError extends AppError {
  constructor(message: string, code: string) {
    super(message, code)
  }
}

// Enhanced validation functions
export const validateProductData = (data: ProductFormData): ValidationResult => {
  const errors: string[] = []
  const warnings: string[] = []

  // Required fields
  if (!data.name?.trim()) {
    errors.push('Product name is required')
  } else if (data.name.length < 2) {
    errors.push('Product name must be at least 2 characters')
  } else if (data.name.length > 100) {
    errors.push('Product name must be less than 100 characters')
  }

  if (!data.hsnCode?.trim()) {
    errors.push('HSN code is required')
  } else if (!/^\d{6,8}$/.test(data.hsnCode)) {
    errors.push('HSN code must be 6-8 digits')
  }

  if (!data.brand?.trim()) {
    errors.push('Brand is required')
  }

  if (!data.category) {
    errors.push('Category is required')
  }

  if (!data.unit) {
    errors.push('Unit is required')
  }

  // Numeric validations
  if (data.gstRate < 0 || data.gstRate > 28) {
    errors.push('GST rate must be between 0 and 28')
  }

  if (data.reorderLevel < 0) {
    errors.push('Reorder level cannot be negative')
  }

  // Business logic validations
  if (data.reorderLevel > 10000) {
    warnings.push('Reorder level seems unusually high')
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

export const validateBatchData = (data: BatchFormData): ValidationResult => {
  const errors: string[] = []
  const warnings: string[] = []

  // Required fields
  if (!data.batchNumber?.trim()) {
    errors.push('Batch number is required')
  }

  if (!data.productId?.trim()) {
    errors.push('Product ID is required')
  }

  // Numeric validations
  if (data.stockQuantity <= 0) {
    errors.push('Stock quantity must be greater than 0')
  }

  if (data.purchaseRate <= 0) {
    errors.push('Purchase rate must be greater than 0')
  }

  if (data.sellingPrice <= 0) {
    errors.push('Selling price must be greater than 0')
  }

  if (data.mrp <= 0) {
    errors.push('MRP must be greater than 0')
  }

  // Business logic validations
  if (data.sellingPrice < data.purchaseRate) {
    errors.push('Selling price cannot be less than purchase rate')
  }

  if (data.mrp < data.sellingPrice) {
    warnings.push('MRP is less than selling price')
  }

  // Date validations
  if (data.expiryDate) {
    const expiryDate = new Date(data.expiryDate)
    const today = new Date()
    
    if (expiryDate <= today) {
      errors.push('Expiry date must be in the future')
    }
    
    if (expiryDate > new Date(today.getTime() + 10 * 365 * 24 * 60 * 60 * 1000)) {
      warnings.push('Expiry date is more than 10 years in the future')
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

// Enhanced error handling wrapper
export const withErrorHandling = async <T>(
  operation: () => Promise<T>,
  context: string,
  fallback?: T
): Promise<T> => {
  try {
    return await operation()
  } catch (error) {
    const appError = error instanceof AppError ? error : new AppError(
      error instanceof Error ? error.message : 'Unknown error',
      'OPERATION_FAILED',
      { context }
    )
    
    handleError(appError, { context })
    
    if (fallback !== undefined) {
      return fallback
    }
    
    throw appError
  }
}

// Performance monitoring
export const withPerformanceMonitoring = async <T>(
  operation: () => Promise<T>,
  operationName: string
): Promise<T> => {
  const startTime = performance.now()
  
  try {
    const result = await operation()
    const duration = performance.now() - startTime
    
    logger.info(`Operation completed`, {
      operation: operationName,
      duration: `${duration.toFixed(2)}ms`,
      success: true
    })
    
    return result
  } catch (error) {
    const duration = performance.now() - startTime
    
    logger.error(`Operation failed`, error as Error, {
      operation: operationName,
      duration: `${duration.toFixed(2)}ms`,
      success: false
    })
    
    throw error
  }
}

// Data sanitization
export const sanitizeProductData = (data: any): ProductFormData => {
  return {
    name: String(data.name || '').trim(),
    hsnCode: String(data.hsnCode || '').trim(),
    gstRate: Number(data.gstRate) || 0,
    unit: String(data.unit || 'kg'),
    category: String(data.category || 'Other'),
    brand: String(data.brand || '').trim(),
    description: String(data.description || '').trim(),
    reorderLevel: Number(data.reorderLevel) || 0
  }
}

export const sanitizeBatchData = (data: any): BatchFormData => {
  return {
    productId: String(data.productId || '').trim(),
    batchNumber: String(data.batchNumber || '').trim(),
    expiryDate: String(data.expiryDate || ''),
    mrp: Number(data.mrp) || 0,
    purchaseRate: Number(data.purchaseRate) || 0,
    sellingPrice: Number(data.sellingPrice) || 0,
    stockQuantity: Number(data.stockQuantity) || 0,
    location: String(data.location || '').trim(),
    dealerId: String(data.dealerId || '').trim(),
    dealerName: String(data.dealerName || '').trim(),
    purchaseDate: String(data.purchaseDate || new Date().toISOString())
  }
}

// Rate limiting for operations
class RateLimiter {
  private operations: Map<string, number[]> = new Map()
  private maxOperations = 100
  private timeWindow = 60000 // 1 minute

  canPerformOperation(operation: string): boolean {
    const now = Date.now()
    const operations = this.operations.get(operation) || []
    
    // Remove old operations
    const recentOperations = operations.filter(time => now - time < this.timeWindow)
    
    if (recentOperations.length >= this.maxOperations) {
      return false
    }
    
    recentOperations.push(now)
    this.operations.set(operation, recentOperations)
    return true
  }
}

export const rateLimiter = new RateLimiter()

// Enhanced business logic with validation
export const createProductWithValidation = async (data: ProductFormData): Promise<any> => {
  const validation = validateProductData(data)
  
  if (!validation.isValid) {
    throw new ProductValidationError(validation.errors.join(', '))
  }
  
  if (!rateLimiter.canPerformOperation('create_product')) {
    throw new ProductBusinessError('Too many product creation attempts', 'RATE_LIMIT_EXCEEDED')
  }
  
  const sanitizedData = sanitizeProductData(data)
  
  return withPerformanceMonitoring(
    () => withErrorHandling(
      async () => {
        // Your existing product creation logic here
        logger.info('Creating new product', { productName: sanitizedData.name })
        return sanitizedData
      },
      'product_creation'
    ),
    'create_product'
  )
}

export const createBatchWithValidation = async (data: BatchFormData): Promise<any> => {
  const validation = validateBatchData(data)
  
  if (!validation.isValid) {
    throw new ProductValidationError(validation.errors.join(', '))
  }
  
  if (!rateLimiter.canPerformOperation('create_batch')) {
    throw new ProductBusinessError('Too many batch creation attempts', 'RATE_LIMIT_EXCEEDED')
  }
  
  const sanitizedData = sanitizeBatchData(data)
  
  return withPerformanceMonitoring(
    () => withErrorHandling(
      async () => {
        // Your existing batch creation logic here
        logger.info('Creating new batch', { 
          batchNumber: sanitizedData.batchNumber,
          productId: sanitizedData.productId 
        })
        return sanitizedData
      },
      'batch_creation'
    ),
    'create_batch'
  )
}
