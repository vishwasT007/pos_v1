export type PurchaseStatus = 'pending' | 'received' | 'partial' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'partial' | 'completed' | 'overdue'
export type SortField = 'purchaseDate' | 'dealerName' | 'totalAmount' | 'status' | 'outstandingAmount'
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

export interface PurchaseItem {
  id: string
  productId: string
  productName: string
  hsnCode: string
  batchNumber?: string
  quantity: number
  unit: string
  costPrice: number
  gstRate: number
  totalPrice: number
  receivedQuantity: number
  pendingQuantity: number
}

export interface Purchase {
  id: string
  purchaseNumber: string
  dealerId: string
  dealerName: string
  dealerGstin: string
  purchaseDate: string
  expectedDeliveryDate: string
  deliveryDate?: string
  
  // Items
  items: PurchaseItem[]
  
  // Amounts
  subtotal: number
  gstAmount: number
  transportationCost: number
  totalAmount: number
  
  // Payment tracking
  payments: PurchasePayment[]
  totalPaid: number
  outstandingAmount: number
  advanceAmount: number
  
  // Status
  status: 'pending' | 'received' | 'partial' | 'completed' | 'cancelled'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PurchasePayment {
  id: string
  purchaseId: string
  amount: number
  paymentMode: 'cash' | 'bank_transfer' | 'cheque' | 'upi'
  paymentDate: string
  referenceNumber?: string
  bankName?: string
  remarks?: string
  isAdvance: boolean
  createdAt: string
}

export interface PurchaseReturn {
  id: string
  returnNumber: string
  purchaseId: string
  dealerId: string
  dealerName: string
  returnDate: string
  reason: string
  
  // Items
  items: PurchaseReturnItem[]
  
  // Amounts
  totalAmount: number
  
  // Financial impact
  reducesOutstanding: boolean
  reducesAdvance: boolean
  dealerCredit: number // If excess balance remains
  
  status: 'pending' | 'approved' | 'processed'
  createdAt: string
}

export interface PurchaseReturnItem {
  id: string
  productId: string
  productName: string
  batchNumber: string
  quantity: number
  unit: string
  costPrice: number
  returnReason: string
  totalAmount: number
}

export interface PurchaseFormData {
  dealerId: string
  dealerName: string
  dealerGstin: string
  purchaseDate: string
  expectedDeliveryDate: string
  items: PurchaseItemFormData[]
  transportationCost: number
  remarks: string
}

export interface PurchaseItemFormData {
  productId: string
  productName: string
  hsnCode: string
  batchNumber: string
  quantity: number
  unit: string
  costPrice: number
  gstRate: number
}

export interface PurchaseReturnFormData {
  purchaseId: string
  dealerId: string
  dealerName: string
  returnDate: string
  reason: string
  items: PurchaseReturnItemFormData[]
}

export interface PurchaseReturnItemFormData {
  productId: string
  productName: string
  batchNumber: string
  quantity: number
  unit: string
  costPrice: number
  returnReason: string
}

export interface PurchaseFilters {
  search: string
  dealerId?: string
  status?: 'pending' | 'received' | 'partial' | 'completed' | 'cancelled'
  dateFrom?: string
  dateTo?: string
  sortBy: SortField
  sortOrder: SortOrder
}

export interface PurchaseStats {
  totalPurchases: number
  totalAmount: number
  totalPaid: number
  totalOutstanding: number
  totalAdvance: number
  pendingDeliveries: number
  pendingAmount: number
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
export const PURCHASE_STATUSES = [
  'pending', 'received', 'partial', 'completed', 'cancelled'
] as const

export const RETURN_STATUSES = [
  'pending', 'approved', 'processed'
] as const

export const PAYMENT_MODES = [
  'cash', 'bank_transfer', 'cheque', 'upi'
] as const

export const GST_RATES = [0, 5, 12, 18, 28] as const

export const SORT_FIELDS: SortField[] = [
  'purchaseDate', 'dealerName', 'totalAmount', 'status', 'outstandingAmount'
]
