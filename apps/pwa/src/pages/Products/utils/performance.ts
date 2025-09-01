import { logger } from '../../../utils/logger'
import { getEnvironmentConfig } from '../../../config/environment'
import { ProductWithBatches, ProductFilters, ProductStats } from '../types/product.types'

// Cache management
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class ProductCache {
  private cache = new Map<string, CacheEntry<any>>()
  private maxSize: number
  private defaultTTL: number

  constructor() {
    const config = getEnvironmentConfig()
    this.maxSize = config.MAX_CACHE_SIZE
    this.defaultTTL = 5 * 60 * 1000 // 5 minutes default
  }

  set<T>(key: string, data: T, ttl?: number): void {
    // Clean expired entries
    this.cleanup()

    // Remove oldest if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) return null

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  delete(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  private cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  getStats(): { size: number; maxSize: number; hitRate: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: 0 // TODO: Implement hit rate tracking
    }
  }
}

export const productCache = new ProductCache()

// Virtual scrolling for large datasets
export class VirtualScroller<T> {
  private items: T[] = []
  private itemHeight: number
  private containerHeight: number
  private scrollTop: number = 0

  constructor(itemHeight: number, containerHeight: number) {
    this.itemHeight = itemHeight
    this.containerHeight = containerHeight
  }

  setItems(items: T[]): void {
    this.items = items
  }

  getVisibleItems(): T[] {
    const startIndex = Math.floor(this.scrollTop / this.itemHeight)
    const endIndex = Math.min(
      startIndex + Math.ceil(this.containerHeight / this.itemHeight),
      this.items.length
    )

    return this.items.slice(startIndex, endIndex)
  }

  setScrollTop(scrollTop: number): void {
    this.scrollTop = scrollTop
  }

  getTotalHeight(): number {
    return this.items.length * this.itemHeight
  }
}

// Debounced search
export const createDebouncedSearch = (delay: number = 300) => {
  let timeoutId: NodeJS.Timeout | null = null

  return (callback: () => void) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    timeoutId = setTimeout(callback, delay)
  }
}

// Optimized filtering with memoization
export const createOptimizedFilter = () => {
  const cache = new Map<string, ProductWithBatches[]>()

  return (products: ProductWithBatches[], filters: ProductFilters): ProductWithBatches[] => {
    const cacheKey = JSON.stringify(filters)
    
    // Check cache first
    const cached = productCache.get<ProductWithBatches[]>(cacheKey)
    if (cached) {
      return cached
    }

    // Apply filters
    let filtered = products

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.hsnCode.toLowerCase().includes(searchLower) ||
        product.brand.toLowerCase().includes(searchLower)
      )
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category)
    }

    // Brand filter
    if (filters.brand) {
      filtered = filtered.filter(product => product.brand === filters.brand)
    }

    // GST rate filter
    if (filters.gstRate !== undefined) {
      filtered = filtered.filter(product => product.gstRate === filters.gstRate)
    }

    // Stock status filter
    if (filters.stockStatus) {
      filtered = filtered.filter(product => {
        switch (filters.stockStatus) {
          case 'out_of_stock':
            return product.totalStock === 0
          case 'low_stock':
            return product.totalStock > 0 && product.totalStock <= product.reorderLevel
          case 'in_stock':
            return product.totalStock > product.reorderLevel
          default:
            return true
        }
      })
    }

    // Expiry status filter
    if (filters.expiryStatus) {
      filtered = filtered.filter(product => {
        const hasExpired = product.expiryAlerts.some(alert => alert.daysUntilExpiry <= 0)
        const hasExpiringSoon = product.expiryAlerts.some(alert => 
          alert.daysUntilExpiry > 0 && alert.daysUntilExpiry <= 30
        )

        switch (filters.expiryStatus) {
          case 'expired':
            return hasExpired
          case 'expiring_soon':
            return hasExpiringSoon
          case 'good':
            return !hasExpired && !hasExpiringSoon
          default:
            return true
        }
      })
    }

    // Sorting
    filtered.sort((a, b) => {
      const aValue = a[filters.sortBy as keyof ProductWithBatches]
      const bValue = b[filters.sortBy as keyof ProductWithBatches]

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return filters.sortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return filters.sortOrder === 'asc' 
          ? aValue - bValue
          : bValue - aValue
      }

      return 0
    })

    // Cache result
    productCache.set(cacheKey, filtered, 2 * 60 * 1000) // 2 minutes TTL

    return filtered
  }
}

// Lazy loading for product images
export const createImageLoader = () => {
  const imageCache = new Map<string, string>()

  return async (imageUrl: string): Promise<string> => {
    if (imageCache.has(imageUrl)) {
      return imageCache.get(imageUrl)!
    }

    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      
      imageCache.set(imageUrl, objectUrl)
      return objectUrl
    } catch (error) {
      logger.error('Failed to load image', error as Error, { imageUrl })
      return '/placeholder-image.png'
    }
  }
}

// Batch operations for better performance
export const batchOperation = async <T, R>(
  items: T[],
  operation: (item: T) => Promise<R>,
  batchSize: number = 10
): Promise<R[]> => {
  const results: R[] = []
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const batchResults = await Promise.all(batch.map(operation))
    results.push(...batchResults)
    
    // Small delay to prevent blocking UI
    if (i + batchSize < items.length) {
      await new Promise(resolve => setTimeout(resolve, 10))
    }
  }
  
  return results
}

// Optimized pagination
export const createOptimizedPagination = (itemsPerPage: number = 10) => {
  return (items: any[], page: number) => {
    const startIndex = (page - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    
    return {
      items: items.slice(startIndex, endIndex),
      paginationInfo: {
        currentPage: page,
        totalPages: Math.ceil(items.length / itemsPerPage),
        totalItems: items.length,
        itemsPerPage
      }
    }
  }
}

// Memory usage monitoring
export const monitorMemoryUsage = () => {
  if ('memory' in performance) {
    const memory = (performance as any).memory
    
    logger.info('Memory usage', {
      usedJSHeapSize: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
      totalJSHeapSize: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
      jsHeapSizeLimit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`
    })
  }
}

// Export utilities
export const optimizedFilter = createOptimizedFilter()
export const debouncedSearch = createDebouncedSearch()
export const imageLoader = createImageLoader()
export const optimizedPagination = createOptimizedPagination()
