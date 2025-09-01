import { Product, ProductBatch, ProductWithBatches, ProductStats } from '../types/product.types'

// Sample Products
export const sampleProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Urea Fertilizer',
    hsnCode: '31021000',
    gstRate: 5,
    unit: 'kg',
    isActive: true,
    reorderLevel: 100,
    category: 'Fertilizers',
    brand: 'IFFCO',
    description: 'High nitrogen fertilizer for better crop growth',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'PROD002',
    name: 'DAP Fertilizer',
    hsnCode: '31031000',
    gstRate: 5,
    unit: 'kg',
    isActive: true,
    reorderLevel: 50,
    category: 'Fertilizers',
    brand: 'Coromandel',
    description: 'Phosphorus rich fertilizer for root development',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 'PROD003',
    name: 'NPK Complex',
    hsnCode: '31052000',
    gstRate: 5,
    unit: 'kg',
    isActive: true,
    reorderLevel: 75,
    category: 'Fertilizers',
    brand: 'Zuari',
    description: 'Balanced NPK fertilizer for all crops',
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  },
  {
    id: 'PROD004',
    name: 'Cypermethrin Pesticide',
    hsnCode: '38089100',
    gstRate: 18,
    unit: 'litre',
    isActive: true,
    reorderLevel: 20,
    category: 'Pesticides',
    brand: 'Bayer',
    description: 'Broad spectrum insecticide for crop protection',
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 'PROD005',
    name: 'Wheat Seeds',
    hsnCode: '10019900',
    gstRate: 0,
    unit: 'kg',
    isActive: true,
    reorderLevel: 200,
    category: 'Seeds',
    brand: 'Mahyco',
    description: 'High yielding wheat variety seeds',
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00:00Z'
  }
]

// Sample Dealers (for reference)
export const sampleDealers = [
  { id: 'DEALER001', name: 'IFFCO Dealers Association', gstin: '27AAAFI1234A1Z5' },
  { id: 'DEALER002', name: 'Coromandel International Ltd', gstin: '33AAACC1234A1Z6' },
  { id: 'DEALER003', name: 'Zuari Agro Chemicals Ltd', gstin: '30AAAZU1234A1Z7' },
  { id: 'DEALER004', name: 'Bayer CropScience Ltd', gstin: '27AAABC1234A1Z8' },
  { id: 'DEALER005', name: 'Mahyco Seeds Ltd', gstin: '27AAAMH1234A1Z9' }
]

// Sample Product Batches
export const sampleProductBatches: ProductBatch[] = [
  // Urea Fertilizer Batches
  {
    id: 'BATCH001',
    productId: 'PROD001',
    batchNumber: 'UR-2024-001',
    expiryDate: '2025-12-31',
    mrp: 300,
    purchaseRate: 250,
    sellingPrice: 280,
    stockQuantity: 500,
    location: 'Warehouse A - Rack 1',
    dealerId: 'DEALER001',
    purchaseDate: '2024-01-15',
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00Z'
  },
  {
    id: 'BATCH002',
    productId: 'PROD001',
    batchNumber: 'UR-2024-002',
    expiryDate: '2025-06-30',
    mrp: 300,
    purchaseRate: 255,
    sellingPrice: 285,
    stockQuantity: 300,
    location: 'Warehouse A - Rack 1',
    dealerId: 'DEALER001',
    purchaseDate: '2024-02-01',
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  // DAP Fertilizer Batches
  {
    id: 'BATCH003',
    productId: 'PROD002',
    batchNumber: 'DAP-2024-001',
    expiryDate: '2025-12-31',
    mrp: 1400,
    purchaseRate: 1200,
    sellingPrice: 1300,
    stockQuantity: 200,
    location: 'Warehouse A - Rack 2',
    dealerId: 'DEALER002',
    purchaseDate: '2024-01-20',
    isActive: true,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  // NPK Complex Batches
  {
    id: 'BATCH004',
    productId: 'PROD003',
    batchNumber: 'NPK-2024-001',
    expiryDate: '2025-09-30',
    mrp: 1200,
    purchaseRate: 1000,
    sellingPrice: 1100,
    stockQuantity: 400,
    location: 'Warehouse A - Rack 3',
    dealerId: 'DEALER003',
    purchaseDate: '2024-01-25',
    isActive: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  },
  // Pesticide Batches
  {
    id: 'BATCH005',
    productId: 'PROD004',
    batchNumber: 'CYP-2024-001',
    expiryDate: '2024-12-31',
    mrp: 450,
    purchaseRate: 380,
    sellingPrice: 420,
    stockQuantity: 100,
    location: 'Warehouse B - Rack 1',
    dealerId: 'DEALER004',
    purchaseDate: '2024-02-01',
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  // Seeds Batches
  {
    id: 'BATCH006',
    productId: 'PROD005',
    batchNumber: 'WHT-2024-001',
    expiryDate: '2025-06-30',
    mrp: 80,
    purchaseRate: 65,
    sellingPrice: 75,
    stockQuantity: 1000,
    location: 'Warehouse C - Rack 1',
    dealerId: 'DEALER005',
    purchaseDate: '2024-02-05',
    isActive: true,
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00:00Z'
  }
]

// Helper function to create products with batches
export const createProductsWithBatches = (): ProductWithBatches[] => {
  return sampleProducts.map(product => {
    const batches = sampleProductBatches.filter(batch => batch.productId === product.id)
    const totalStock = batches.reduce((sum, batch) => sum + batch.stockQuantity, 0)
    const totalValue = batches.reduce((sum, batch) => sum + (batch.stockQuantity * batch.sellingPrice), 0)
    
    // Calculate expiry alerts
    const expiryAlerts = batches
      .filter(batch => batch.expiryDate)
      .map(batch => {
        const daysUntilExpiry = Math.ceil((new Date(batch.expiryDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        
        let alertLevel: 'critical' | 'warning' | 'info' = 'info'
        if (daysUntilExpiry <= 30) alertLevel = 'critical'
        else if (daysUntilExpiry <= 60) alertLevel = 'warning'
        
        return {
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          daysUntilExpiry,
          alertLevel,
          stockQuantity: batch.stockQuantity
        }
      })
      .filter(alert => alert.daysUntilExpiry > 0) // Only show non-expired
    
    return {
      ...product,
      batches,
      totalStock,
      totalValue,
      expiryAlerts
    }
  })
}

// Helper function to calculate product statistics
export const calculateProductStats = (products: ProductWithBatches[]): ProductStats => {
  const totalProducts = products.length
  const totalStock = products.reduce((sum, product) => sum + product.totalStock, 0)
  const totalValue = products.reduce((sum, product) => sum + product.totalValue, 0)
  
  const lowStockProducts = products.filter(product => 
    product.totalStock <= product.reorderLevel
  ).length
  
  const expiringProducts = products.filter(product => 
    product.expiryAlerts.some(alert => alert.alertLevel === 'critical' || alert.alertLevel === 'warning')
  ).length
  
  const expiredProducts = products.filter(product => 
    product.expiryAlerts.some(alert => alert.daysUntilExpiry <= 0)
  ).length
  
  const activeProducts = products.filter(product => product.isActive).length
  
  return {
    totalProducts,
    totalStock,
    totalValue,
    lowStockProducts,
    expiringProducts,
    expiredProducts,
    activeProducts
  }
}

// Helper function to get stock status
export const getStockStatus = (product: ProductWithBatches): 'in_stock' | 'low_stock' | 'out_of_stock' => {
  if (product.totalStock === 0) return 'out_of_stock'
  if (product.totalStock <= product.reorderLevel) return 'low_stock'
  return 'in_stock'
}

// Helper function to get expiry status
export const getExpiryStatus = (product: ProductWithBatches): 'expired' | 'expiring_soon' | 'good' => {
  const hasExpired = product.expiryAlerts.some(alert => alert.daysUntilExpiry <= 0)
  const hasExpiringSoon = product.expiryAlerts.some(alert => 
    alert.alertLevel === 'critical' || alert.alertLevel === 'warning'
  )
  
  if (hasExpired) return 'expired'
  if (hasExpiringSoon) return 'expiring_soon'
  return 'good'
}

// Helper function to generate product ID
export const generateProductId = (): string => {
  return `PROD${Date.now()}`
}

// Helper function to generate batch ID
export const generateBatchId = (): string => {
  return `BATCH${Date.now()}`
}

// Helper function to calculate profit margin
export const calculateProfitMargin = (purchaseRate: number, sellingPrice: number): number => {
  if (purchaseRate === 0) return 0
  return ((sellingPrice - purchaseRate) / purchaseRate) * 100
}

export const productCategories = [
  'Fertilizers', 'Seeds', 'Pesticides', 'Herbicides', 
  'Lubricants', 'Irrigation', 'Tools', 'Machinery', 'Other'
] as const

export const productBrands = [
  'IFFCO', 'Coromandel', 'UPL', 'Syngenta', 'Bayer', 
  'Mahyco', 'Castrol', 'Shell', 'Finolex', 'Other'
] as const

export const productUnits = [
  'Bags', 'Bottles', 'Cans', 'Pieces', 'Liters', 
  'Kilograms', 'Meters', 'Sets', 'Rolls'
] as const
