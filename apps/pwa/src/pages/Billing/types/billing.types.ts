export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  address: string
  gstin?: string
  customerType: CustomerType
  outstandingAmount: number
  creditLimit: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  hsnCode: string
  batchNumber: string
  mrp: number
  sellingPrice: number
  costPrice: number
  stockQuantity: number
  unit: string
  gstRate: number
  isActive: boolean
}

export interface BillingItem {
  id: string
  productId: string
  productName: string
  hsnCode: string
  batchNumber: string
  quantity: number
  unit: string
  unitPrice: number
  gstRate: number
  gstAmount: number
  totalAmount: number
  discountPercentage: number
  discountAmount: number
  finalAmount: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  customerId: string
  customerName: string
  customerGstin?: string
  customerPhone?: string
  customerAddress?: string
  invoiceDate: string
  dueDate: string
  billType: BillType
  
  // Items - Fixed type consistency
  items: BillingItem[]
  
  // Amounts
  subtotal: number
  gstAmount: number
  totalAmount: number
  totalGst: number
  totalDiscount: number
  grandTotal: number
  
  // Payment tracking
  payments: Payment[]
  totalPaid: number
  outstandingAmount: number
  advanceAmount: number
  
  // Status
  status: InvoiceStatus
  paymentStatus: PaymentStatus
  isActive: boolean
  
  // Additional fields
  notes?: string
  terms?: string
  
  createdAt: string
  updatedAt: string
}

// Fixed: Use consistent type for invoice items
export interface InvoiceItem extends BillingItem {
  // Inherits all properties from BillingItem
}

export interface Payment {
  id: string
  invoiceId: string
  amount: number
  paymentMode: PaymentMethod
  paymentDate: string
  referenceNumber?: string
  bankName?: string
  remarks?: string
  isAdvance: boolean
  createdAt: string
}

export interface InvoiceFormData {
  customerId: string
  customerName: string
  customerGstin: string
  customerPhone: string
  customerAddress: string
  invoiceDate: string
  dueDate: string
  billType: BillType
  items: InvoiceItemFormData[]
  paymentMethod?: PaymentMethod
  paymentAmount?: number
  remarks: string
  notes: string
  terms: string
}

export interface InvoiceItemFormData {
  productId: string
  productName: string
  hsnCode: string
  batchNumber: string
  quantity: number
  unit: string
  costPrice: number
  sellingPrice: number
  unitPrice: number
  gstRate: number
  discountPercentage: number
}

export interface PaymentFormData {
  invoiceId: string
  amount: number
  paymentMode: PaymentMethod
  paymentDate: string
  referenceNumber: string
  bankName: string
  remarks: string
  isAdvance: boolean
}

export interface BillingFilters {
  search: string
  customerId?: string
  billType?: BillType
  paymentStatus?: PaymentStatus
  dateFrom?: string
  dateTo?: string
  minAmount?: number
  maxAmount?: number
  sortBy: SortField
  sortOrder: SortOrder
}

export interface BillingStats {
  totalInvoices: number
  totalAmount: number
  paidAmount: number
  outstandingAmount: number
  todayInvoices: number
  todayAmount: number
  thisMonthInvoices: number
  thisMonthAmount: number
  overdueInvoices: number
  overdueAmount: number
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export interface InvoiceFilters {
  search: string
  customerId?: string
  status?: InvoiceStatus
  billType?: BillType
  dateFrom?: string
  dateTo?: string
  sortBy: SortField
  sortOrder: SortOrder
}

export interface InvoiceStats {
  totalInvoices: number
  totalAmount: number
  totalPaid: number
  totalOutstanding: number
  totalAdvance: number
  overdueInvoices: number
  overdueAmount: number
}

// Fixed: Use more specific types
export type CustomerType = 'retail' | 'wholesale' | 'farmer' | 'dealer'
export type BillType = 'pakka' | 'kachha' | 'retail' | 'tax' | 'gst' | 'proforma'
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque' | 'credit' | 'advance'
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled'
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partial' | 'overdue'
export type SortField = 'invoiceNumber' | 'customerName' | 'totalAmount' | 'outstandingAmount' | 'invoiceDate' | 'dueDate' | 'grandTotal' | 'paymentStatus'
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

// Constants with proper typing
export const CUSTOMER_TYPES: readonly CustomerType[] = ['retail', 'wholesale', 'farmer', 'dealer'] as const
export const BILL_TYPES: readonly BillType[] = ['pakka', 'kachha', 'retail', 'tax', 'gst', 'proforma'] as const
export const PAYMENT_METHODS: readonly PaymentMethod[] = ['cash', 'card', 'upi', 'bank_transfer', 'cheque', 'credit', 'advance'] as const
export const PAYMENT_STATUSES: readonly PaymentStatus[] = ['pending', 'partial', 'paid', 'overdue', 'cancelled'] as const
export const INVOICE_STATUSES: readonly InvoiceStatus[] = ['draft', 'sent', 'paid', 'partial', 'overdue'] as const
export const SORT_FIELDS: readonly SortField[] = ['invoiceNumber', 'customerName', 'invoiceDate', 'dueDate', 'grandTotal', 'paymentStatus', 'totalAmount', 'outstandingAmount'] as const
export const SORT_ORDERS: readonly SortOrder[] = ['asc', 'desc'] as const
export const VIEW_MODES: readonly ViewMode[] = ['cards', 'list'] as const
export const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const

export const GST_RATES = [0, 5, 12, 18, 28] as const
export const DEFAULT_CREDIT_TERMS = 30
export const DEFAULT_DISCOUNT_PERCENTAGE = 0
