import { Dealer, DealerFinancials, DealerTransaction, DealerFilters } from '../types/dealer.types'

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

// Financial calculations
export const calculateNetBalance = (outstanding: number, advance: number): number => {
  return advance - outstanding
}

export const getBalanceStatus = (netBalance: number): 'credit' | 'debit' | 'square' => {
  if (netBalance > 0) return 'credit'
  if (netBalance < 0) return 'debit'
  return 'square'
}

export const getBalanceStatusColor = (status: 'credit' | 'debit' | 'square'): string => {
  switch (status) {
    case 'credit': return 'bg-green-100 text-green-800'
    case 'debit': return 'bg-red-100 text-red-800'
    case 'square': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getBalanceStatusText = (status: 'credit' | 'debit' | 'square'): string => {
  switch (status) {
    case 'credit': return 'We have credit'
    case 'debit': return 'We owe them'
    case 'square': return 'Square'
    default: return 'Unknown'
  }
}

// Payment processing
export const processPayment = (
  dealerId: string,
  amount: number,
  paymentMode: string,
  isAdvance: boolean = false,
  referenceNumber?: string,
  bankName?: string,
  remarks?: string
): DealerTransaction => {
  return {
    id: `PAY-${Date.now()}`,
    dealerId,
    transactionType: isAdvance ? 'advance_payment' : 'payment',
    referenceNumber: referenceNumber || `PAY-${Date.now()}`,
    amount,
    description: isAdvance ? 'Advance payment' : 'Payment against outstanding',
    transactionDate: new Date().toISOString(),
    paymentMode: paymentMode as any,
    bankName,
    remarks,
    createdAt: new Date().toISOString()
  }
}

// Purchase return processing
export const processPurchaseReturn = (
  dealerId: string,
  purchaseId: string,
  returnAmount: number,
  reason: string
): {
  returnTransaction: DealerTransaction
  financialImpact: {
    reducesOutstanding: boolean
    reducesAdvance: boolean
    dealerCredit: number
  }
} => {
  // This would typically involve complex business logic
  // For now, we'll implement a simple approach
  
  const returnTransaction: DealerTransaction = {
    id: `RET-${Date.now()}`,
    dealerId,
    transactionType: 'purchase_return',
    referenceNumber: `RET-${purchaseId}`,
    amount: returnAmount,
    description: `Purchase return: ${reason}`,
    transactionDate: new Date().toISOString(),
    remarks: reason,
    createdAt: new Date().toISOString()
  }

  // Financial impact calculation
  // This is a simplified version - in real implementation, you'd need to:
  // 1. Check current dealer financials
  // 2. Apply return amount against outstanding first
  // 3. Then against advance if any
  // 4. Calculate remaining credit
  
  const financialImpact = {
    reducesOutstanding: true, // Assume it reduces outstanding
    reducesAdvance: false,    // Assume it doesn't reduce advance
    dealerCredit: 0           // No excess credit in this case
  }

  return {
    returnTransaction,
    financialImpact
  }
}

// Filtering and Search
export const filterDealers = (
  dealers: Dealer[],
  filters: DealerFilters
): Dealer[] => {
  let filtered = [...dealers]

  // Search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter(dealer =>
      dealer.name.toLowerCase().includes(searchLower) ||
      dealer.companyName?.toLowerCase().includes(searchLower) ||
      dealer.gstin.toLowerCase().includes(searchLower) ||
      dealer.city.toLowerCase().includes(searchLower) ||
      dealer.state.toLowerCase().includes(searchLower)
    )
  }

  // City filter
  if (filters.city) {
    filtered = filtered.filter(dealer => dealer.city === filters.city)
  }

  // State filter
  if (filters.state) {
    filtered = filtered.filter(dealer => dealer.state === filters.state)
  }

  // Active status filter
  if (filters.isActive !== undefined) {
    filtered = filtered.filter(dealer => dealer.isActive === filters.isActive)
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
      case 'companyName':
        aValue = a.companyName?.toLowerCase() || ''
        bValue = b.companyName?.toLowerCase() || ''
        break
      case 'outstandingAmount':
        // This would need dealer financials to be passed
        aValue = 0
        bValue = 0
        break
      case 'advanceAmount':
        // This would need dealer financials to be passed
        aValue = 0
        bValue = 0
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
export const paginateDealers = (
  dealers: Dealer[],
  currentPage: number,
  itemsPerPage: number
): { dealers: Dealer[], paginationInfo: { currentPage: number, totalPages: number, totalItems: number, itemsPerPage: number } } => {
  const totalItems = dealers.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedDealers = dealers.slice(startIndex, endIndex)

  return {
    dealers: paginatedDealers,
    paginationInfo: {
      currentPage,
      totalPages,
      totalItems,
      itemsPerPage
    }
  }
}

// Statistics calculation
export const calculateDealerStats = (dealers: Dealer[], financials: DealerFinancials[]): any => {
  const totalDealers = dealers.length
  const activeDealers = dealers.filter(d => d.isActive).length
  const totalOutstanding = financials.reduce((sum, f) => sum + f.outstandingAmount, 0)
  const totalAdvance = financials.reduce((sum, f) => sum + f.advanceAmount, 0)
  const dealersWithCredit = financials.filter(f => f.outstandingAmount > 0).length
  const dealersWithAdvance = financials.filter(f => f.advanceAmount > 0).length

  return {
    totalDealers,
    activeDealers,
    totalOutstanding,
    totalAdvance,
    dealersWithCredit,
    dealersWithAdvance
  }
}

// Validation
export const validateDealerData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!data.name?.trim()) {
    errors.push('Dealer name is required')
  }

  if (!data.gstin?.trim()) {
    errors.push('GSTIN is required')
  }

  if (!data.phone?.trim()) {
    errors.push('Phone number is required')
  }

  if (!data.address?.trim()) {
    errors.push('Address is required')
  }

  if (!data.city?.trim()) {
    errors.push('City is required')
  }

  if (!data.state?.trim()) {
    errors.push('State is required')
  }

  if (!data.pincode?.trim()) {
    errors.push('Pincode is required')
  }

  if (data.creditLimit === undefined || data.creditLimit < 0) {
    errors.push('Valid credit limit is required')
  }

  if (data.paymentTerms === undefined || data.paymentTerms < 0) {
    errors.push('Valid payment terms are required')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Utility functions
export const generateDealerId = (): string => {
  return `DEALER${Date.now()}`
}

export const getUniqueCities = (dealers: Dealer[]): string[] => {
  return [...new Set(dealers.map(dealer => dealer.city))].sort()
}

export const getUniqueStates = (dealers: Dealer[]): string[] => {
  return [...new Set(dealers.map(dealer => dealer.state))].sort()
}
