export type CustomerType = 'Retail' | 'Wholesale' | 'Farmer' | 'Dealer'
export type BillType = 'Pakka' | 'Kachha'
export type PaymentMethod = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | 'Cheque'
export type PaymentStatus = 'Pending' | 'Partial' | 'Completed' | 'Failed'
export type SortField = 'saleDate' | 'customerName' | 'grandTotal' | 'paymentStatus'
export type SortOrder = 'asc' | 'desc'
export type ViewMode = 'cards' | 'list'

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  address: string
  district: string
  customerType: CustomerType
  gstNumber: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface SaleItem {
  id: string
  productId: string
  productName: string
  productCategory: string
  productBrand: string
  hsnCode: string
  batchNumber: string
  unit: string
  quantity: number
  mrp: number
  sellingPrice: number
  costPrice: number
  discount: number
  gstRate: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  totalAmount: number
}

export interface Sale {
  id: string
  invoiceNumber: string
  customerId: string
  customerName: string
  customerPhone: string
  customerType: CustomerType
  billType: BillType
  items: SaleItem[]
  subtotal: number
  totalDiscount: number
  totalGST: number
  totalCGST: number
  totalSGST: number
  totalIGST: number
  grandTotal: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paidAmount: number
  dueAmount: number
  saleDate: string
  dueDate?: string
  notes?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface SaleItemFormData {
  productId: string
  productName: string
  productCategory: string
  productBrand: string
  hsnCode: string
  batchNumber: string
  unit: string
  quantity: number
  mrp: number
  sellingPrice: number
  costPrice: number
  discount: number
  gstRate: number
}

export interface SaleFormData {
  customerId: string
  customerName: string
  customerPhone: string
  customerType: CustomerType
  billType: BillType
  items: SaleItemFormData[]
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paidAmount: number
  dueDate: string
  notes: string
}

export interface SaleFilters {
  searchTerm: string
  selectedCustomerType: string
  selectedBillType: string
  selectedPaymentStatus: string
  selectedPaymentMethod: string
  dateFrom: string
  dateTo: string
  sortBy: SortField
  sortOrder: SortOrder
}

export interface SaleStats {
  totalSales: number
  totalRevenue: number
  totalItems: number
  averageOrderValue: number
  todaySales: number
  thisMonthSales: number
  pendingPayments: number
  completedPayments: number
  topProducts: Array<{
    name: string
    quantity: number
    revenue: number
  }>
  topCustomers: Array<{
    name: string
    orderCount: number
    totalSpent: number
  }>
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
export const CUSTOMER_TYPES: CustomerType[] = ['Retail', 'Wholesale', 'Farmer', 'Dealer']
export const BILL_TYPES: BillType[] = ['Pakka', 'Kachha']
export const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Cheque']
export const PAYMENT_STATUSES: PaymentStatus[] = ['Pending', 'Partial', 'Completed', 'Failed']
export const SORT_FIELDS: SortField[] = ['saleDate', 'customerName', 'grandTotal', 'paymentStatus']
export const SORT_ORDERS: SortOrder[] = ['asc', 'desc']
export const VIEW_MODES: ViewMode[] = ['cards', 'list']
export const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100]
