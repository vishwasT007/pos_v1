import { ProductBatch, ProductWithBatches, ProductFilters, ProductStats } from '../types/product.types'

// Add dealer return functionality to existing utilities

export interface DealerReturnData {
  id: string
  returnNumber: string
  dealerId: string
  dealerName: string
  returnDate: string
  items: DealerReturnItem[]
  totalValue: number
  status: 'pending' | 'approved' | 'rejected' | 'completed'
  notes: string
  createdAt: string
  updatedAt: string
}

export interface DealerReturnItem {
  id: string
  returnId: string
  batchId: string
  productId: string
  productName: string
  batchNumber: string
  quantity: number
  unit: string
  purchaseRate: number
  returnValue: number
  returnReason: string
  expiryDate: string
}

// Create dealer return
export const createDealerReturn = async (returnData: Omit<DealerReturnData, 'id' | 'returnNumber' | 'createdAt' | 'updatedAt'>): Promise<DealerReturnData> => {
  const returnId = `DR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  const returnNumber = `DR-${new Date().getFullYear()}-${Date.now()}`
  
  const newReturn: DealerReturnData = {
    ...returnData,
    id: returnId,
    returnNumber,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  try {
    // Store in IndexedDB
    const { addDealerReturn } = await import('./dealerReturnStorage')
    await addDealerReturn(newReturn)
    
    // Update product batches (reduce stock)
    const { updateBatchStock } = await import('./productStorage')
    for (const item of returnData.items) {
      await updateBatchStock(item.batchId, item.quantity, 'subtract')
    }
    
    return newReturn
  } catch (error) {
    console.error('Error creating dealer return:', error)
    throw error
  }
}

// Get all dealer returns
export const getAllDealerReturns = async (): Promise<DealerReturnData[]> => {
  try {
    const { getAllDealerReturns } = await import('./dealerReturnStorage')
    return await getAllDealerReturns()
  } catch (error) {
    console.error('Error getting dealer returns:', error)
    return []
  }
}

// Update dealer return status
export const updateDealerReturnStatus = async (returnId: string, status: DealerReturnData['status']): Promise<void> => {
  try {
    const { updateDealerReturn } = await import('./dealerReturnStorage')
    await updateDealerReturn(returnId, { status, updatedAt: new Date().toISOString() })
  } catch (error) {
    console.error('Error updating dealer return status:', error)
    throw error
  }
}

// Calculate return value
export const calculateReturnValue = (items: DealerReturnItem[]): number => {
  return items.reduce((sum, item) => sum + item.returnValue, 0)
}

// Validate return data
export const validateReturnData = (returnData: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!returnData.dealerId?.trim()) {
    errors.push('Dealer is required')
  }

  if (!returnData.returnDate?.trim()) {
    errors.push('Return date is required')
  }

  if (!Array.isArray(returnData.items) || returnData.items.length === 0) {
    errors.push('At least one item must be selected for return')
  }

  returnData.items?.forEach((item: any, index: number) => {
    if (!item.batchId?.trim()) {
      errors.push(`Item ${index + 1}: Batch is required`)
    }
    if (!item.quantity || item.quantity <= 0) {
      errors.push(`Item ${index + 1}: Valid quantity is required`)
    }
    if (!item.returnReason?.trim()) {
      errors.push(`Item ${index + 1}: Return reason is required`)
    }
  })

  return { isValid: errors.length === 0, errors }
}

// Formatting utilities
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// FIFO Inventory Management
export const getFIFOBatches = (product: ProductWithBatches, quantity: number): Array<{ batch: ProductBatch, quantity: number }> => {
  const sortedBatches = [...product.batches]
    .filter(batch => batch.stockQuantity > 0)
    .sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime())
  
  const result: Array<{ batch: ProductBatch, quantity: number }> = []
  let remainingQuantity = quantity
  
  for (const batch of sortedBatches) {
    if (remainingQuantity <= 0) break
    
    const availableQuantity = Math.min(batch.stockQuantity, remainingQuantity)
    result.push({ batch, quantity: availableQuantity })
    remainingQuantity -= availableQuantity
  }
  
  return result
}

export const calculateFIFOCost = (product: ProductWithBatches, quantity: number): number => {
  const fifoBatches = getFIFOBatches(product, quantity)
  return fifoBatches.reduce((total, { batch, quantity }) => {
    return total + (batch.purchaseRate * quantity)
  }, 0)
}

// Expiry Management
export const getExpiryStatus = (expiryDate: string): 'expired' | 'critical' | 'warning' | 'good' => {
  const daysUntilExpiry = Math.ceil((new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  
  if (daysUntilExpiry <= 0) return 'expired'
  if (daysUntilExpiry <= 30) return 'critical'
  if (daysUntilExpiry <= 60) return 'warning'
  return 'good'
}

export const getExpiryAlertColor = (status: 'expired' | 'critical' | 'warning' | 'good'): string => {
  switch (status) {
    case 'expired': return 'bg-red-100 text-red-800'
    case 'critical': return 'bg-orange-100 text-orange-800'
    case 'warning': return 'bg-yellow-100 text-yellow-800'
    case 'good': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getExpiryAlertText = (status: 'expired' | 'critical' | 'warning' | 'good'): string => {
  switch (status) {
    case 'expired': return 'Expired'
    case 'critical': return 'Expiring Soon'
    case 'warning': return 'Expiring in 60 days'
    case 'good': return 'Good'
    default: return 'Unknown'
  }
}

// Stock Management
export const getStockStatus = (product: ProductWithBatches): 'in_stock' | 'low_stock' | 'out_of_stock' => {
  if (product.totalStock === 0) return 'out_of_stock'
  if (product.totalStock <= product.reorderLevel) return 'low_stock'
  return 'in_stock'
}

export const getStockStatusColor = (status: 'in_stock' | 'low_stock' | 'out_of_stock'): string => {
  switch (status) {
    case 'in_stock': return 'bg-green-100 text-green-800'
    case 'low_stock': return 'bg-yellow-100 text-yellow-800'
    case 'out_of_stock': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getStockStatusText = (status: 'in_stock' | 'low_stock' | 'out_of_stock'): string => {
  switch (status) {
    case 'in_stock': return 'In Stock'
    case 'low_stock': return 'Low Stock'
    case 'out_of_stock': return 'Out of Stock'
    default: return 'Unknown'
  }
}

// Filtering and Search
export const filterProducts = (
  products: ProductWithBatches[],
  filters: ProductFilters
): ProductWithBatches[] => {
  let filtered = [...products]

  // Search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter(product =>
      product.name.toLowerCase().includes(searchLower) ||
      product.hsnCode.toLowerCase().includes(searchLower) ||
      product.brand?.toLowerCase().includes(searchLower) ||
      product.category.toLowerCase().includes(searchLower)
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

  // GST Rate filter
  if (filters.gstRate !== undefined) {
    filtered = filtered.filter(product => product.gstRate === filters.gstRate)
  }

  // Stock Status filter
  if (filters.stockStatus) {
    filtered = filtered.filter(product => getStockStatus(product) === filters.stockStatus)
  }

  // Expiry Status filter
  if (filters.expiryStatus) {
    filtered = filtered.filter(product => {
      const hasExpired = product.expiryAlerts.some(alert => alert.daysUntilExpiry <= 0)
      const hasExpiringSoon = product.expiryAlerts.some(alert => 
        alert.alertLevel === 'critical' || alert.alertLevel === 'warning'
      )
      
      let status: 'expired' | 'expiring_soon' | 'good'
      if (hasExpired) status = 'expired'
      else if (hasExpiringSoon) status = 'expiring_soon'
      else status = 'good'
      
      switch (filters.expiryStatus) {
        case 'expired': return status === 'expired'
        case 'expiring_soon': return status === 'expired' || status === 'expiring_soon'
        case 'good': return status === 'good'
        default: return true
      }
    })
  }

  // Sort
  filtered.sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (filters.sortBy) {
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'category':
        aValue = a.category.toLowerCase()
        bValue = b.category.toLowerCase()
        break
      case 'stockQuantity':
        aValue = a.totalStock
        bValue = b.totalStock
        break
      case 'gstRate':
        aValue = a.gstRate
        bValue = b.gstRate
        break
      case 'createdAt':
        aValue = new Date(a.createdAt)
        bValue = new Date(b.createdAt)
        break
      default:
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
    }

    if (filters.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  return filtered
}

// Pagination
export const paginateProducts = (
  products: ProductWithBatches[],
  currentPage: number,
  itemsPerPage: number
): { products: ProductWithBatches[], paginationInfo: { currentPage: number, totalPages: number, totalItems: number, itemsPerPage: number } } => {
  const totalItems = products.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedProducts = products.slice(startIndex, endIndex)

  return {
    products: paginatedProducts,
    paginationInfo: {
      currentPage,
      totalPages,
      totalItems,
      itemsPerPage
    }
  }
}

// Statistics Calculation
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

// Batch Management
export const getBatchByNumber = (product: ProductWithBatches, batchNumber: string): ProductBatch | undefined => {
  return product.batches.find(batch => batch.batchNumber === batchNumber)
}

export const getBatchStock = (product: ProductWithBatches, batchNumber: string): number => {
  const batch = getBatchByNumber(product, batchNumber)
  return batch?.stockQuantity || 0
}

export const updateBatchStock = (
  product: ProductWithBatches,
  batchNumber: string,
  quantity: number,
  operation: 'add' | 'subtract'
): ProductWithBatches => {
  const updatedProduct = { ...product }
  const batchIndex = updatedProduct.batches.findIndex(batch => batch.batchNumber === batchNumber)
  
  if (batchIndex !== -1) {
    const updatedBatch = { ...updatedProduct.batches[batchIndex] }
    
    if (operation === 'add') {
      updatedBatch.stockQuantity += quantity
    } else {
      updatedBatch.stockQuantity = Math.max(0, updatedBatch.stockQuantity - quantity)
    }
    
    updatedBatch.updatedAt = new Date().toISOString()
    updatedProduct.batches[batchIndex] = updatedBatch
    
    // Recalculate totals
    updatedProduct.totalStock = updatedProduct.batches.reduce((sum, batch) => sum + batch.stockQuantity, 0)
    updatedProduct.totalValue = updatedProduct.batches.reduce((sum, batch) => sum + (batch.stockQuantity * batch.sellingPrice), 0)
  }
  
  return updatedProduct
}

// Validation
export const validateProductData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!data.name?.trim()) {
    errors.push('Product name is required')
  }

  if (!data.hsnCode?.trim()) {
    errors.push('HSN code is required')
  }

  if (data.gstRate === undefined || data.gstRate < 0) {
    errors.push('Valid GST rate is required')
  }

  if (!data.unit?.trim()) {
    errors.push('Unit is required')
  }

  if (!data.category?.trim()) {
    errors.push('Category is required')
  }

  if (data.reorderLevel === undefined || data.reorderLevel < 0) {
    errors.push('Valid reorder level is required')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

export const validateBatchData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!data.batchNumber?.trim()) {
    errors.push('Batch number is required')
  }

  if (!data.expiryDate) {
    errors.push('Expiry date is required')
  }

  if (data.mrp === undefined || data.mrp <= 0) {
    errors.push('Valid MRP is required')
  }

  if (data.purchaseRate === undefined || data.purchaseRate <= 0) {
    errors.push('Valid purchase rate is required')
  }

  if (data.sellingPrice === undefined || data.sellingPrice <= 0) {
    errors.push('Valid selling price is required')
  }

  if (data.stockQuantity === undefined || data.stockQuantity < 0) {
    errors.push('Valid stock quantity is required')
  }

  if (!data.purchaseDate) {
    errors.push('Purchase date is required')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Utility functions
export const generateProductId = (): string => {
  return `PROD${Date.now()}`
}

export const generateBatchId = (): string => {
  return `BATCH${Date.now()}`
}

export const calculateProfitMargin = (purchaseRate: number, sellingPrice: number): number => {
  if (purchaseRate === 0) return 0
  return ((sellingPrice - purchaseRate) / purchaseRate) * 100
}

export const getUniqueCategories = (products: ProductWithBatches[]): string[] => {
  return [...new Set(products.map(product => product.category))].sort()
}

export const getUniqueBrands = (products: ProductWithBatches[]): string[] => {
  return [...new Set(products.map(product => product.brand).filter((brand): brand is string => Boolean(brand)))].sort()
}

// Enhanced Business Logic Functions
export const processSale = (
  product: ProductWithBatches, 
  quantity: number, 
  customerId: string, 
  customerName: string,
  invoiceNumber: string
): { success: boolean; message: string; saleData?: any } => {
  try {
    // Check if enough stock available
    if (product.totalStock < quantity) {
      return { 
        success: false, 
        message: `Insufficient stock. Available: ${product.totalStock} ${product.unit}` 
      }
    }

    // Apply FIFO logic
    const fifoBatches = getFIFOBatches(product, quantity)
    let remainingQuantity = quantity
    const saleItems: any[] = []
    let totalRevenue = 0
    let totalCost = 0

    for (const { batch, quantity: batchQuantity } of fifoBatches) {
      const saleQuantity = Math.min(remainingQuantity, batchQuantity)
      const itemRevenue = saleQuantity * batch.sellingPrice
      const itemCost = saleQuantity * batch.purchaseRate
      
      saleItems.push({
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        quantity: saleQuantity,
        sellingPrice: batch.sellingPrice,
        purchaseRate: batch.purchaseRate,
        revenue: itemRevenue,
        cost: itemCost,
        profit: itemRevenue - itemCost
      })

      totalRevenue += itemRevenue
      totalCost += itemCost
      remainingQuantity -= saleQuantity

      if (remainingQuantity <= 0) break
    }

    const saleData = {
      id: `SALE-${Date.now()}`,
      productId: product.id,
      customerId,
      customerName,
      invoiceNumber,
      quantity,
      totalRevenue,
      totalCost,
      netProfit: totalRevenue - totalCost,
      profitMargin: ((totalRevenue - totalCost) / totalRevenue) * 100,
      saleDate: new Date().toISOString(),
      items: saleItems
    }

    return { success: true, message: 'Sale processed successfully', saleData }
  } catch (error) {
    return { success: false, message: `Error processing sale: ${error}` }
  }
}

export const processReturn = (
  product: ProductWithBatches,
  batchId: string,
  quantity: number,
  returnType: 'customer' | 'dealer',
  reason: string,
  referenceNumber: string
): { success: boolean; message: string; returnData?: any } => {
  try {
    const batch = product.batches.find(b => b.id === batchId)
    if (!batch) {
      return { success: false, message: 'Batch not found' }
    }

    const returnData = {
      id: `RET-${Date.now()}`,
      productId: product.id,
      batchId,
      batchNumber: batch.batchNumber,
      quantity,
      returnType,
      reason,
      referenceNumber,
      returnDate: new Date().toISOString()
    }

    return { success: true, message: 'Return processed successfully', returnData }
  } catch (error) {
    return { success: false, message: `Error processing return: ${error}` }
  }
}

export const calculateProductAnalytics = (product: ProductWithBatches, sales: any[] = [], returns: any[] = []): any => {
  const productSales = sales.filter(sale => sale.productId === product.id)
  const productReturns = returns.filter(ret => ret.productId === product.id)

  const totalSales = productSales.reduce((sum, sale) => sum + sale.totalRevenue, 0)
  const totalReturns = productReturns.reduce((sum, ret) => sum + ret.quantity, 0)
  const netProfit = productSales.reduce((sum, sale) => sum + sale.netProfit, 0)
  const averageProfitMargin = productSales.length > 0 
    ? productSales.reduce((sum, sale) => sum + sale.profitMargin, 0) / productSales.length 
    : 0

  // Top selling batches
  const batchSales = productSales.reduce((acc, sale) => {
    sale.items.forEach((item: any) => {
      if (!acc[item.batchId]) {
        acc[item.batchId] = { quantitySold: 0, revenue: 0, batchNumber: item.batchNumber }
      }
      acc[item.batchId].quantitySold += item.quantity
      acc[item.batchId].revenue += item.revenue
    })
    return acc
  }, {})

  const topSellingBatches = Object.entries(batchSales)
    .map(([batchId, data]: [string, any]) => ({
      batchId,
      batchNumber: data.batchNumber,
      quantitySold: data.quantitySold,
      revenue: data.revenue
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  // Expiry risk assessment
  const now = new Date()
  const expiringIn30Days = product.batches.filter(batch => {
    if (!batch.expiryDate) return false
    const daysUntilExpiry = Math.ceil((new Date(batch.expiryDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0
  }).length

  const expiringIn60Days = product.batches.filter(batch => {
    if (!batch.expiryDate) return false
    const daysUntilExpiry = Math.ceil((new Date(batch.expiryDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 60 && daysUntilExpiry > 30
  }).length

  const expired = product.batches.filter(batch => {
    if (!batch.expiryDate) return false
    return new Date(batch.expiryDate) < now
  }).length

  return {
    totalSales,
    totalReturns,
    netProfit,
    averageProfitMargin,
    topSellingBatches,
    expiryRisk: {
      expiringIn30Days,
      expiringIn60Days,
      expired
    }
  }
}
