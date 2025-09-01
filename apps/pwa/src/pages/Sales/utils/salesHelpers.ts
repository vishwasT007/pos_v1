import { Sale, SaleFilters, SaleStats } from '../types/sales.types'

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
export const filterSales = (sales: Sale[], filters: SaleFilters): Sale[] => {
  let filtered = [...sales]

  // Search term filter
  if (filters.searchTerm) {
    const searchTerm = filters.searchTerm.toLowerCase()
    filtered = filtered.filter(sale =>
      sale.invoiceNumber.toLowerCase().includes(searchTerm) ||
      sale.customerName.toLowerCase().includes(searchTerm) ||
      sale.customerPhone.includes(searchTerm) ||
      sale.items.some(item => 
        item.productName.toLowerCase().includes(searchTerm) ||
        item.productCategory.toLowerCase().includes(searchTerm)
      )
    )
  }

  // Customer type filter
  if (filters.selectedCustomerType !== 'all') {
    filtered = filtered.filter(sale => sale.customerType === filters.selectedCustomerType)
  }

  // Bill type filter
  if (filters.selectedBillType !== 'all') {
    filtered = filtered.filter(sale => sale.billType === filters.selectedBillType)
  }

  // Payment status filter
  if (filters.selectedPaymentStatus !== 'all') {
    filtered = filtered.filter(sale => sale.paymentStatus === filters.selectedPaymentStatus)
  }

  // Payment method filter
  if (filters.selectedPaymentMethod !== 'all') {
    filtered = filtered.filter(sale => sale.paymentMethod === filters.selectedPaymentMethod)
  }

  // Date range filter
  if (filters.dateFrom) {
    filtered = filtered.filter(sale => new Date(sale.saleDate) >= new Date(filters.dateFrom))
  }
  if (filters.dateTo) {
    filtered = filtered.filter(sale => new Date(sale.saleDate) <= new Date(filters.dateTo))
  }

  // Sort
  filtered.sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (filters.sortBy) {
      case 'saleDate':
        aValue = new Date(a.saleDate).getTime()
        bValue = new Date(b.saleDate).getTime()
        break
      case 'customerName':
        aValue = a.customerName.toLowerCase()
        bValue = b.customerName.toLowerCase()
        break
      case 'grandTotal':
        aValue = a.grandTotal
        bValue = b.grandTotal
        break
      case 'paymentStatus':
        aValue = a.paymentStatus
        bValue = b.paymentStatus
        break
      default:
        aValue = new Date(a.saleDate).getTime()
        bValue = new Date(b.saleDate).getTime()
    }

    if (filters.sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  return filtered
}

// Pagination function
export const paginateSales = (sales: Sale[], currentPage: number, itemsPerPage: number): Sale[] => {
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  return sales.slice(startIndex, endIndex)
}

// Stats calculation
export const calculateSaleStats = (sales: Sale[]): SaleStats => {
  if (sales.length === 0) {
    return {
      totalSales: 0,
      totalRevenue: 0,
      totalItems: 0,
      averageOrderValue: 0,
      todaySales: 0,
      thisMonthSales: 0,
      pendingPayments: 0,
      completedPayments: 0,
      topProducts: [],
      topCustomers: []
    }
  }

  const today = new Date().toDateString()
  const thisMonth = new Date().getMonth()
  const thisYear = new Date().getFullYear()

  const totalSales = sales.length
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.grandTotal, 0)
  const totalItems = sales.reduce((sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0)
  const averageOrderValue = totalRevenue / totalSales

  const todaySales = sales.filter(sale => new Date(sale.saleDate).toDateString() === today).length
  const thisMonthSales = sales.filter(sale => {
    const saleDate = new Date(sale.saleDate)
    return saleDate.getMonth() === thisMonth && saleDate.getFullYear() === thisYear
  }).length

  const pendingPayments = sales.filter(sale => sale.paymentStatus === 'Pending').length
  const completedPayments = sales.filter(sale => sale.paymentStatus === 'Completed').length

  // Top products
  const productStats = new Map<string, { quantity: number; revenue: number }>()
  sales.forEach(sale => {
    sale.items.forEach(item => {
      const existing = productStats.get(item.productName) || { quantity: 0, revenue: 0 }
      productStats.set(item.productName, {
        quantity: existing.quantity + item.quantity,
        revenue: existing.revenue + item.totalAmount
      })
    })
  })

  const topProducts = Array.from(productStats.entries())
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  // Top customers
  const customerStats = new Map<string, { orderCount: number; totalSpent: number }>()
  sales.forEach(sale => {
    const existing = customerStats.get(sale.customerName) || { orderCount: 0, totalSpent: 0 }
    customerStats.set(sale.customerName, {
      orderCount: existing.orderCount + 1,
      totalSpent: existing.totalSpent + sale.grandTotal
    })
  })

  const topCustomers = Array.from(customerStats.entries())
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5)

  return {
    totalSales,
    totalRevenue,
    totalItems,
    averageOrderValue,
    todaySales,
    thisMonthSales,
    pendingPayments,
    completedPayments,
    topProducts,
    topCustomers
  }
}

// Color helpers for UI
export const getPaymentStatusColor = (status: string) => {
  switch (status) {
    case 'Completed':
      return { bgColor: 'bg-green-100', color: 'text-green-800' }
    case 'Pending':
      return { bgColor: 'bg-yellow-100', color: 'text-yellow-800' }
    case 'Partial':
      return { bgColor: 'bg-blue-100', color: 'text-blue-800' }
    case 'Failed':
      return { bgColor: 'bg-red-100', color: 'text-red-800' }
    default:
      return { bgColor: 'bg-gray-100', color: 'text-gray-800' }
  }
}

export const getBillTypeColor = (type: string) => {
  switch (type) {
    case 'Pakka':
      return { bgColor: 'bg-purple-100', color: 'text-purple-800' }
    case 'Kachha':
      return { bgColor: 'bg-orange-100', color: 'text-orange-800' }
    default:
      return { bgColor: 'bg-gray-100', color: 'text-gray-800' }
  }
}

export const getCustomerTypeColor = (type: string) => {
  switch (type) {
    case 'Retail':
      return { bgColor: 'bg-blue-100', color: 'text-blue-800' }
    case 'Wholesale':
      return { bgColor: 'bg-green-100', color: 'text-green-800' }
    case 'Farmer':
      return { bgColor: 'bg-yellow-100', color: 'text-yellow-800' }
    case 'Dealer':
      return { bgColor: 'bg-purple-100', color: 'text-purple-800' }
    default:
      return { bgColor: 'bg-gray-100', color: 'text-gray-800' }
  }
}

// Invoice generation helpers
export const generateInvoiceNumber = (): string => {
  const year = new Date().getFullYear()
  const month = String(new Date().getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `INV-${year}${month}-${random}`
}

export const calculateGST = (amount: number, gstRate: number) => {
  const gstAmount = (amount * gstRate) / 100
  const cgstAmount = gstRate <= 18 ? gstAmount / 2 : 0
  const sgstAmount = gstRate <= 18 ? gstAmount / 2 : 0
  const igstAmount = gstRate > 18 ? gstAmount : 0

  return {
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount
  }
}

export const calculateTotal = (items: Array<{ sellingPrice: number; quantity: number; discount: number; gstRate: number }>) => {
  const subtotal = items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0)
  const totalDiscount = items.reduce((sum, item) => sum + ((item.discount / 100) * (item.sellingPrice * item.quantity)), 0)
  const taxableAmount = subtotal - totalDiscount
  const totalGST = items.reduce((sum, item) => {
    const itemTaxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
    return sum + (itemTaxableAmount * item.gstRate / 100)
  }, 0)

  return {
    subtotal,
    totalDiscount,
    taxableAmount,
    totalGST,
    grandTotal: taxableAmount + totalGST
  }
}
