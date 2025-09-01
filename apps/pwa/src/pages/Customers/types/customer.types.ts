export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  address: string
  city: string
  state: string
  pincode: string
  gstin?: string
  customerType: 'retail' | 'wholesale' | 'farmer' | 'business'
  creditLimit: number
  paymentTerms: number // days
  isActive: boolean
  createdAt: string
  updatedAt: string
  // Additional properties for backward compatibility
  village?: string // Alias for city
  district?: string // Alias for city
  gstNumber?: string // Alias for gstin
  totalPurchases?: number // Calculated from transactions
  totalAmount?: number // Calculated from transactions
  outstandingAmount?: number // Calculated from financials
  lastPurchaseDate?: string // Calculated from transactions
}

export interface CustomerFinancials {
  customerId: string
  outstandingAmount: number // Amount owed by customer
  advanceAmount: number // Amount paid in advance
  netBalance: number // outstandingAmount - advanceAmount (negative means customer owes us)
  lastTransactionDate: string
  lastPaymentDate?: string
}

export interface CustomerTransaction {
  id: string
  customerId: string
  transactionType: 'sale' | 'sale_return' | 'payment' | 'advance_payment'
  referenceNumber: string // Invoice number or payment reference
  amount: number
  description: string
  transactionDate: string
  paymentMode?: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit'
  chequeNumber?: string
  bankName?: string
  remarks?: string
}

export interface CustomerFormData {
  name: string
  phone: string
  email: string
  address: string
  city: string
  state: string
  pincode: string
  gstin: string
  customerType: CustomerType
  creditLimit: number
  paymentTerms: number
  // ADDED: Missing properties
  village: string
  district: string
  gstNumber: string
  isActive: boolean
}

export interface CustomerFilters {
  search: string
  city?: string
  state?: string
  customerType?: 'retail' | 'wholesale' | 'farmer' | 'business'
  isActive?: boolean
  sortBy: SortField
  sortOrder: SortOrder
  // Backward compatibility properties
  searchTerm?: string // Alias for search
  selectedType?: 'retail' | 'wholesale' | 'farmer' | 'business' | 'all' // Alias for customerType
  selectedDistrict?: string // Alias for city
  selectedState?: string // Alias for state
  hasOutstanding?: boolean
}

export interface CustomerStats {
  totalCustomers: number
  activeCustomers: number
  totalOutstanding: number
  totalAdvance: number
  customersWithCredit: number
  customersWithAdvance: number
  // Backward compatibility properties
  totalRevenue?: number // Alias for totalOutstanding
  outstandingAmount?: number // Alias for totalOutstanding
  averageOrderValue?: number // Calculated from totalAmount / totalPurchases
  topCustomers?: Array<{ name: string; totalAmount: number }>
  customerTypeDistribution?: Record<string, number>
  districtDistribution?: Record<string, number>
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  itemsPerPage: number
  totalItems: number
  startIndex: number
  endIndex: number
}

export type SortField = 'name' | 'phone' | 'outstandingAmount' | 'advanceAmount' | 'createdAt'
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

export type CustomerType = 'retail' | 'wholesale' | 'farmer' | 'business'

// Constants
export const CUSTOMER_TYPES: CustomerType[] = [
  'retail', 'wholesale', 'farmer', 'business'
] as const

export const CUSTOMER_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir',
  'Ladakh', 'Chandigarh', 'Dadra & Nagar Haveli', 'Daman & Diu', 'Lakshadweep', 'Puducherry'
] as const

// Maharashtra specific constants for backward compatibility
export const MAHARASHTRA_STATES = ['Maharashtra'] as const
export const MAHARASHTRA_DISTRICTS = [
  'Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana', 'Chandrapur',
  'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna', 'Kolhapur', 'Latur',
  'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded', 'Nashik', 'Osmanabad', 'Palghar',
  'Parbhani', 'Pune', 'Raigad', 'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur',
  'Thane', 'Wardha', 'Washim', 'Yavatmal'
] as const

export const PAYMENT_MODES = [
  'cash', 'upi', 'card', 'bank_transfer', 'cheque', 'credit'
] as const
