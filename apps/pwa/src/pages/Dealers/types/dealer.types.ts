export type DealerType = 'Manufacturer' | 'Distributor' | 'Wholesaler' | 'Supplier'
export type PaymentStatus = 'Paid' | 'Pending' | 'Partial' | 'Overdue'
export type SortField = 'name' | 'companyName' | 'outstandingAmount' | 'advanceAmount' | 'createdAt'
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

export interface Dealer {
  id: string
  name: string
  companyName?: string
  gstin: string
  phone: string
  email?: string
  address: string
  city: string
  state: string
  pincode: string
  contactPerson?: string
  creditLimit: number
  paymentTerms: number // days
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface DealerFinancials {
  dealerId: string
  outstandingAmount: number // Amount owed to dealer
  advanceAmount: number // Amount paid in advance
  netBalance: number // advanceAmount - outstandingAmount
  lastTransactionDate: string
  lastPaymentDate?: string
}

export interface DealerTransaction {
  id: string
  dealerId: string
  transactionType: 'purchase' | 'purchase_return' | 'payment' | 'advance_payment'
  referenceNumber: string // Purchase order number or payment reference
  amount: number
  description: string
  transactionDate: string
  paymentMode?: 'cash' | 'bank_transfer' | 'cheque' | 'upi'
  chequeNumber?: string
  bankName?: string
  remarks?: string
  createdAt: string
}

export interface DealerFormData {
  name: string
  companyName: string
  gstin: string
  phone: string
  email: string
  address: string
  city: string
  state: string
  pincode: string
  contactPerson: string
  creditLimit: number
  paymentTerms: number
}

export interface DealerFilters {
  search: string
  city?: string
  state?: string
  isActive?: boolean
  sortBy: SortField
  sortOrder: SortOrder
}

export interface DealerStats {
  totalDealers: number
  activeDealers: number
  totalOutstanding: number
  totalAdvance: number
  dealersWithCredit: number
  dealersWithAdvance: number
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  itemsPerPage: number
  totalItems: number
  startIndex: number
  endIndex: number
}

// Constants
export const DEALER_TYPES: DealerType[] = ['Manufacturer', 'Distributor', 'Wholesaler', 'Supplier']
export const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending', 'Partial', 'Overdue']
export const SORT_FIELDS: SortField[] = ['name', 'companyName', 'outstandingAmount', 'advanceAmount', 'createdAt']
export const SORT_ORDERS: SortOrder[] = ['asc', 'desc']
export const VIEW_MODES: ViewMode[] = ['cards', 'list']
export const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100]

// Indian States for dropdown
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
] as const

export const DEALER_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir',
  'Ladakh', 'Chandigarh', 'Dadra & Nagar Haveli', 'Daman & Diu', 'Lakshadweep', 'Puducherry'
] as const

export const PAYMENT_MODES = [
  'cash', 'bank_transfer', 'cheque', 'upi'
] as const
