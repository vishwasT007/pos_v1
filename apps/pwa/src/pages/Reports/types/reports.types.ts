export interface DateRange {
  startDate: string
  endDate: string
}

export interface ReportFilters {
  dateRange: DateRange
  category?: string
  subcategory?: string
  dealerId?: string
  customerId?: string
  productId?: string
  paymentStatus?: string
  minAmount?: number
  maxAmount?: number
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

// Sales Report Types
export interface SalesReportData {
  totalSales: number
  totalRevenue: number
  totalGST: number
  totalDiscounts: number
  netRevenue: number
  averageOrderValue: number
  totalOrders: number
  topProducts: TopProduct[]
  topCustomers: TopCustomer[]
  monthlyTrends: MonthlyTrend[]
  categoryBreakdown: CategoryBreakdown[]
  paymentMethodBreakdown: PaymentMethodBreakdown[]
}

export interface TopProduct {
  productId: string
  productName: string
  quantity: number
  revenue: number
  percentage: number
}

export interface TopCustomer {
  customerId: string
  customerName: string
  totalOrders: number
  totalSpent: number
  averageOrderValue: number
}

export interface MonthlyTrend {
  month: string
  sales: number
  revenue: number
  orders: number
}

export interface CategoryBreakdown {
  category: string
  sales: number
  revenue: number
  percentage: number
}

export interface PaymentMethodBreakdown {
  method: string
  count: number
  amount: number
  percentage: number
}

// Inventory Report Types
export interface InventoryReportData {
  totalProducts: number
  totalValue: number
  lowStockItems: LowStockItem[]
  outOfStockItems: OutOfStockItem[]
  categoryDistribution: CategoryDistribution[]
  stockValueByCategory: StockValueByCategory[]
  stockMovement: StockMovement[]
}

export interface LowStockItem {
  productId: string
  productName: string
  currentStock: number
  minStock: number
  category: string
  value: number
}

export interface OutOfStockItem {
  productId: string
  productName: string
  category: string
  lastRestocked: string
  daysOutOfStock: number
}

export interface CategoryDistribution {
  category: string
  productCount: number
  totalValue: number
  percentage: number
}

export interface StockValueByCategory {
  category: string
  totalValue: number
  productCount: number
  averageValue: number
}

export interface StockMovement {
  productId: string
  productName: string
  type: 'in' | 'out'
  quantity: number
  date: string
  reference: string
}

// Financial Report Types
export interface FinancialReportData {
  totalRevenue: number
  totalExpenses: number
  grossProfit: number
  netProfit: number
  profitMargin: number
  cashFlow: CashFlow[]
  outstandingDues: OutstandingDue[]
  dealerPayments: DealerPayment[]
  monthlyProfitability: MonthlyProfitability[]
}

export interface CashFlow {
  date: string
  type: 'inflow' | 'outflow'
  category: string
  amount: number
  description: string
}

export interface OutstandingDue {
  customerId: string
  customerName: string
  amount: number
  daysOverdue: number
  lastPayment: string
}

export interface DealerPayment {
  dealerId: string
  dealerName: string
  totalPurchases: number
  totalPaid: number
  outstandingAmount: number
  lastPayment: string
}

export interface MonthlyProfitability {
  month: string
  revenue: number
  expenses: number
  profit: number
  margin: number
}

// Customer Analytics Types
export interface CustomerAnalyticsData {
  totalCustomers: number
  activeCustomers: number
  newCustomers: number
  customerRetention: number
  averageCustomerValue: number
  customerSegments: CustomerSegment[]
  customerLifetimeValue: CustomerLifetimeValue[]
  geographicDistribution: GeographicDistribution[]
}

export interface CustomerSegment {
  segment: string
  count: number
  percentage: number
  averageValue: number
}

export interface CustomerLifetimeValue {
  customerId: string
  customerName: string
  totalOrders: number
  totalSpent: number
  firstOrder: string
  lastOrder: string
  lifetimeValue: number
}

export interface GeographicDistribution {
  state: string
  customerCount: number
  totalRevenue: number
  percentage: number
}

// Report Configuration Types
export interface ReportConfig {
  id: string
  name: string
  description: string
  category: 'sales' | 'inventory' | 'financial' | 'customer' | 'gst'
  icon: string
  enabled: boolean
}

export interface ReportExportOptions {
  format: 'pdf' | 'excel' | 'csv'
  includeCharts: boolean
  includeData: boolean
  dateRange: DateRange
}

// Constants
export const REPORT_CATEGORIES = [
  { id: 'sales', name: 'Sales Reports', icon: 'TrendingUp', color: 'text-green-600' },
  { id: 'inventory', name: 'Inventory Reports', icon: 'Package', color: 'text-blue-600' },
  { id: 'financial', name: 'Financial Reports', icon: 'DollarSign', color: 'text-purple-600' },
  { id: 'customer', name: 'Customer Analytics', icon: 'Users', color: 'text-orange-600' },
  { id: 'gst', name: 'GST Reports', icon: 'FileText', color: 'text-red-600' }
] as const

export const DATE_RANGE_OPTIONS = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: 'last7days' },
  { label: 'Last 30 Days', value: 'last30days' },
  { label: 'This Month', value: 'thisMonth' },
  { label: 'Last Month', value: 'lastMonth' },
  { label: 'This Quarter', value: 'thisQuarter' },
  { label: 'This Year', value: 'thisYear' },
  { label: 'Custom Range', value: 'custom' }
] as const

export const EXPORT_FORMATS = [
  { label: 'PDF', value: 'pdf', icon: 'FileText' },
  { label: 'Excel', value: 'excel', icon: 'FileSpreadsheet' },
  { label: 'CSV', value: 'csv', icon: 'FileText' }
] as const
