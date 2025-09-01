export interface Product {
  id: string
  name: string
  hsnCode: string
  gstRate: number
  unit: string
  isActive: boolean
  reorderLevel: number
  category: string
  brand: string  // Made mandatory
  description?: string
  createdAt: string
  updatedAt: string
}

export interface ProductBatch {
  id: string
  productId: string
  batchNumber: string
  expiryDate?: string
  mrp: number
  purchaseRate: number
  sellingPrice: number
  stockQuantity: number
  location?: string
  dealerId?: string
  dealerName?: string
  purchaseDate: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductWithBatches extends Product {
  batches: ProductBatch[]
  totalStock: number
  totalValue: number
  expiryAlerts: ExpiryAlert[]
}

export interface ExpiryAlert {
  batchId: string
  batchNumber: string
  daysUntilExpiry: number
  alertLevel: 'critical' | 'warning' | 'info'
  stockQuantity: number
}

export interface ProductFormData {
  name: string
  hsnCode: string
  gstRate: number
  unit: string
  category: string
  brand: string
  description: string
  reorderLevel: number
}

export interface BatchFormData {
  productId: string
  batchNumber: string
  expiryDate: string
  mrp: number
  purchaseRate: number
  sellingPrice: number
  stockQuantity: number
  location: string
  dealerId: string
  dealerName: string  // Added for display
  purchaseDate: string
}

export interface ProductFilters {
  search: string
  category?: string
  brand?: string
  gstRate?: number
  stockStatus?: 'in_stock' | 'low_stock' | 'out_of_stock'
  expiryStatus?: 'expired' | 'expiring_soon' | 'good'
  sortBy: SortField
  sortOrder: SortOrder
}

export interface ProductStats {
  totalProducts: number
  totalStock: number
  totalValue: number
  lowStockProducts: number
  expiringProducts: number
  expiredProducts: number
  activeProducts: number
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export type SortField = 'name' | 'category' | 'stockQuantity' | 'gstRate' | 'createdAt'

// Enhanced business logic interfaces
export interface SaleTransaction {
  id: string
  productId: string
  batchId: string
  quantity: number
  sellingPrice: number
  customerId: string
  customerName: string
  saleDate: string
  invoiceNumber: string
  totalAmount: number
  profitMargin: number
}

export interface ReturnTransaction {
  id: string
  productId: string
  batchId: string
  quantity: number
  returnType: 'customer' | 'dealer'
  reason: string
  returnDate: string
  referenceNumber: string
}

export interface ProductAnalytics {
  totalSales: number
  totalReturns: number
  netProfit: number
  averageProfitMargin: number
  topSellingBatches: Array<{
    batchId: string
    batchNumber: string
    quantitySold: number
    revenue: number
  }>
  expiryRisk: {
    expiringIn30Days: number
    expiringIn60Days: number
    expired: number
  }
}
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

// Constants
export const PRODUCT_CATEGORIES = [
  'Fertilizers',
  'Pesticides',
  'Seeds',
  'Tools',
  'Equipment',
  'Animal Feed',
  'Other'
] as const

export const PRODUCT_UNITS = [
  'kg',
  'litre',
  'piece',
  'pack',
  'ton',
  'quintal',
  'gram',
  'ml'
] as const

export const GST_RATES = [0, 5, 12, 18, 28] as const

export const EXPIRY_ALERT_LEVELS = {
  CRITICAL: 30,    // 30 days or less
  WARNING: 60,     // 60 days or less
  INFO: 90         // 90 days or less
} as const

export const STOCK_STATUS_LEVELS = {
  OUT_OF_STOCK: 0,
  LOW_STOCK: 10,   // Below reorder level
  IN_STOCK: 10     // Above reorder level
} as const
