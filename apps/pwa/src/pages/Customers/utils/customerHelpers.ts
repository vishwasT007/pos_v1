import { Customer, CustomerFilters, CustomerStats, CustomerType } from '../types/customer.types'

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const filterCustomers = (customers: Customer[], filters: CustomerFilters): Customer[] => {
  return customers.filter(customer => {
    const matchesSearch = !filters.searchTerm || 
      customer.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      customer.phone.includes(filters.searchTerm) ||
      (customer.village ?? customer.city)?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(filters.searchTerm.toLowerCase())

    const matchesType = filters.selectedType === 'all' || customer.customerType === filters.selectedType
    const matchesDistrict = filters.selectedDistrict === 'all' || (customer.district ?? customer.city) === filters.selectedDistrict
    const matchesState = filters.selectedState === 'all' || customer.state === filters.selectedState
    const matchesOutstanding = !filters.hasOutstanding || (customer.outstandingAmount ?? 0) > 0
    const matchesActive = !filters.isActive || customer.isActive

    return matchesSearch && matchesType && matchesDistrict && matchesState && matchesOutstanding && matchesActive
  })
}

export const calculateCustomerStats = (customers: Customer[]): CustomerStats => {
  const totalCustomers = customers.length
  const activeCustomers = customers.filter(c => c.isActive).length
  const totalRevenue = customers.reduce((sum, c) => sum + (c.totalAmount ?? 0), 0)
  const outstandingAmount = customers.reduce((sum, c) => sum + (c.outstandingAmount ?? 0), 0)
  const averageOrderValue = totalCustomers > 0 ? totalRevenue / totalCustomers : 0

  // Top customers by total amount
  const topCustomers = [...customers]
    .sort((a, b) => (b.totalAmount ?? 0) - (a.totalAmount ?? 0))
    .slice(0, 5)
    .map(customer => ({
      name: customer.name,
      totalAmount: customer.totalAmount ?? 0
    }))

  // Customer type distribution
  const customerTypeDistribution: Record<string, number> = {
    'retail': 0,
    'wholesale': 0,
    'farmer': 0,
    'business': 0
  }
  customers.forEach(customer => {
    customerTypeDistribution[customer.customerType]++
  })

  // District distribution
  const districtDistribution: Record<string, number> = {}
  customers.forEach(customer => {
    const district = customer.district ?? customer.city
    if (district) {
      districtDistribution[district] = (districtDistribution[district] || 0) + 1
    }
  })

  return {
    totalCustomers,
    activeCustomers,
    totalOutstanding: outstandingAmount,
    totalAdvance: 0,
    customersWithCredit: 0,
    customersWithAdvance: 0,
    totalRevenue,
    outstandingAmount,
    averageOrderValue,
    topCustomers,
    customerTypeDistribution,
    districtDistribution
  }
}

export const getCustomerTypeColor = (type: CustomerType): string => {
  switch (type) {
    case 'farmer':
      return 'bg-green-100 text-green-800'
    case 'business':
      return 'bg-blue-100 text-blue-800'
    case 'wholesale':
      return 'bg-purple-100 text-purple-800'
    case 'retail':
      return 'bg-orange-100 text-orange-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export const getOutstandingStatusColor = (amount: number): string => {
  if (amount === 0) return 'text-green-600'
  if (amount <= 5000) return 'text-yellow-600'
  return 'text-red-600'
}

export const getOutstandingStatusText = (amount: number): string => {
  if (amount === 0) return 'No Outstanding'
  if (amount <= 5000) return 'Low Outstanding'
  return 'High Outstanding'
}

export const validateCustomerData = (data: Partial<Customer>): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  if (!data.name?.trim()) errors.push('Name is required')
  if (!data.phone?.trim()) errors.push('Phone number is required')
  if (data.phone && !/^\d{10}$/.test(data.phone)) errors.push('Phone number must be 10 digits')
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('Invalid email format')
  if (!data.address?.trim()) errors.push('Address is required')
  if (!data.village?.trim()) errors.push('Village is required')
  if (!data.district?.trim()) errors.push('District is required')
  if (!data.state?.trim()) errors.push('State is required')
  if (!data.pincode?.trim()) errors.push('Pincode is required')
  if (data.pincode && !/^\d{6}$/.test(data.pincode)) errors.push('Pincode must be 6 digits')
  if (data.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(data.gstNumber)) {
    errors.push('Invalid GST number format')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

export const sortCustomers = (customers: Customer[], sortBy: string, sortOrder: 'asc' | 'desc'): Customer[] => {
  return [...customers].sort((a, b) => {
    let aValue: any
    let bValue: any

    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case 'totalAmount':
        aValue = a.totalAmount
        bValue = b.totalAmount
        break
      case 'outstandingAmount':
        aValue = a.outstandingAmount
        bValue = b.outstandingAmount
        break
      case 'totalPurchases':
        aValue = a.totalPurchases
        bValue = b.totalPurchases
        break
      case 'lastPurchaseDate':
        aValue = a.lastPurchaseDate || '1900-01-01'
        bValue = b.lastPurchaseDate || '1900-01-01'
        break
      case 'createdAt':
        aValue = a.createdAt
        bValue = b.createdAt
        break
      default:
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })
}
