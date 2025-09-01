import { Purchase, PurchaseFilters, PurchaseStats } from '../types/purchase.types'

// Formatting functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Filter functions
export const filterPurchases = (purchases: Purchase[], filters: PurchaseFilters): Purchase[] => {
  let filtered = [...purchases]

  // Search term filter
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase()
    filtered = filtered.filter(purchase =>
      purchase.purchaseNumber.toLowerCase().includes(searchTerm) ||
      purchase.dealerName.toLowerCase().includes(searchTerm) ||
      purchase.dealerGstin.toLowerCase().includes(searchTerm) ||
      purchase.items.some(item => item.productName.toLowerCase().includes(searchTerm))
    )
  }

  // Status filter
  if (filters.status) {
    filtered = filtered.filter(purchase => purchase.status === filters.status)
  }

  // Dealer filter
  if (filters.dealerId) {
    filtered = filtered.filter(purchase => purchase.dealerId === filters.dealerId)
  }

  // Date range filter
  if (filters.dateFrom) {
    filtered = filtered.filter(purchase => new Date(purchase.purchaseDate) >= new Date(filters.dateFrom!))
  }
  if (filters.dateTo) {
    filtered = filtered.filter(purchase => new Date(purchase.purchaseDate) <= new Date(filters.dateTo!))
  }

  // Sort
  filtered.sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (filters.sortBy) {
      case 'purchaseDate':
        aValue = new Date(a.purchaseDate).getTime()
        bValue = new Date(b.purchaseDate).getTime()
        break
      case 'dealerName':
        aValue = a.dealerName.toLowerCase()
        bValue = b.dealerName.toLowerCase()
        break
      case 'totalAmount':
        aValue = a.totalAmount
        bValue = b.totalAmount
        break
      case 'status':
        aValue = a.status.toLowerCase()
        bValue = b.status.toLowerCase()
        break
      case 'outstandingAmount':
        aValue = a.outstandingAmount
        bValue = b.outstandingAmount
        break
      default:
        aValue = a.purchaseDate
        bValue = b.purchaseDate
    }

    if (filters.sortOrder === 'desc') {
      return bValue > aValue ? 1 : bValue < aValue ? -1 : 0
    } else {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0
    }
  })

  return filtered
}

// Pagination functions
export const paginatePurchases = (purchases: Purchase[], page: number, itemsPerPage: number): Purchase[] => {
  const startIndex = (page - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  return purchases.slice(startIndex, endIndex)
}

// Status color functions
export const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return { bgColor: 'bg-green-100', color: 'text-green-800' }
    case 'received':
      return { bgColor: 'bg-blue-100', color: 'text-blue-800' }
    case 'partial':
      return { bgColor: 'bg-yellow-100', color: 'text-yellow-800' }
    case 'pending':
      return { bgColor: 'bg-orange-100', color: 'text-orange-800' }
    case 'cancelled':
      return { bgColor: 'bg-red-100', color: 'text-red-800' }
    default:
      return { bgColor: 'bg-gray-100', color: 'text-gray-800' }
  }
}

export const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return 'Completed'
    case 'received':
      return 'Received'
    case 'partial':
      return 'Partially Received'
    case 'pending':
      return 'Pending'
    case 'cancelled':
      return 'Cancelled'
    default:
      return 'Unknown'
  }
}

// Validation functions
export const validatePurchaseData = (data: any): { isValid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}

  if (!data.purchaseNumber?.trim()) errors.purchaseNumber = 'Purchase number is required'
  if (!data.purchaseDate) errors.purchaseDate = 'Purchase date is required'
  if (!data.expectedDeliveryDate) errors.expectedDeliveryDate = 'Expected delivery date is required'
  if (!data.dealerId?.trim()) errors.dealerId = 'Dealer is required'
  if (!data.items || data.items.length === 0) errors.items = 'At least one item is required'

  data.items.forEach((item: any, index: number) => {
    if (!item.productId?.trim()) errors[`item-${index}-productId`] = `Product for item ${index + 1} is required`
    if (item.quantity <= 0) errors[`item-${index}-quantity`] = `Quantity for item ${index + 1} must be positive`
    if (item.costPrice <= 0) errors[`item-${index}-costPrice`] = `Cost price for item ${index + 1} must be positive`
    if (item.gstRate < 0) errors[`item-${index}-gstRate`] = `GST rate for item ${index + 1} cannot be negative`
  })

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

// Calculate totals for purchase items
export const calculateItemTotals = (items: any[]) => {
  return items.map(item => ({
    ...item,
    totalPrice: item.quantity * item.costPrice * (1 + item.gstRate / 100)
  }))
}

// Calculate purchase totals
export const calculatePurchaseTotals = (purchases: Purchase[]): Purchase[] => {
  return purchases.map(purchase => {
    const subtotal = purchase.items.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0)
    const gstAmount = purchase.items.reduce((sum, item) => sum + (item.quantity * item.costPrice * item.gstRate / 100), 0)
    const totalAmount = subtotal + gstAmount + purchase.transportationCost

    const totalPaid = purchase.payments.reduce((sum, payment) => sum + payment.amount, 0)
    const outstandingAmount = totalAmount - totalPaid
    const advanceAmount = outstandingAmount < 0 ? Math.abs(outstandingAmount) : 0
    const finalOutstanding = outstandingAmount > 0 ? outstandingAmount : 0

    return {
      ...purchase,
      subtotal,
      gstAmount,
      totalAmount,
      totalPaid,
      outstandingAmount: finalOutstanding,
      advanceAmount
    }
  })
}

// Calculate purchase statistics
export const calculatePurchaseStats = (purchases: Purchase[]): PurchaseStats => {
  const totalPurchases = purchases.length
  const totalAmount = purchases.reduce((sum, p) => sum + p.totalAmount, 0)
  const totalPaid = purchases.reduce((sum, p) => sum + p.totalPaid, 0)
  const totalOutstanding = purchases.reduce((sum, p) => sum + p.outstandingAmount, 0)
  const totalAdvance = purchases.reduce((sum, p) => sum + p.advanceAmount, 0)
  const pendingDeliveries = purchases.filter(p => p.status === 'pending').length
  const pendingAmount = purchases
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.totalAmount, 0)

  return {
    totalPurchases,
    totalAmount,
    totalPaid,
    totalOutstanding,
    totalAdvance,
    pendingDeliveries,
    pendingAmount
  }
}
