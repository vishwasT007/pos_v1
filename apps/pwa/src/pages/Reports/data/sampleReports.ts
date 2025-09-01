import { 
  SalesReportData, 
  InventoryReportData, 
  FinancialReportData, 
  CustomerAnalyticsData,
  DateRange 
} from '../types/reports.types'

// Helper function to get date range
export const getDateRange = (option: string): DateRange => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  switch (option) {
    case 'today':
      return {
        startDate: today.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'yesterday':
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)
      return {
        startDate: yesterday.toISOString().split('T')[0],
        endDate: yesterday.toISOString().split('T')[0]
      }
    case 'last7days':
      const last7Days = new Date(today)
      last7Days.setDate(last7Days.getDate() - 7)
      return {
        startDate: last7Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'last30days':
      const last30Days = new Date(today)
      last30Days.setDate(last30Days.getDate() - 30)
      return {
        startDate: last30Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'thisMonth':
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      return {
        startDate: thisMonth.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'lastMonth':
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      return {
        startDate: lastMonth.toISOString().split('T')[0],
        endDate: lastMonthEnd.toISOString().split('T')[0]
      }
    case 'thisQuarter':
      const quarter = Math.floor(now.getMonth() / 3)
      const quarterStart = new Date(now.getFullYear(), quarter * 3, 1)
      return {
        startDate: quarterStart.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'thisYear':
      const thisYear = new Date(now.getFullYear(), 0, 1)
      return {
        startDate: thisYear.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    default:
      return {
        startDate: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
  }
}

// Sample Sales Report Data
export const sampleSalesReportData: SalesReportData = {
  totalSales: 1247,
  totalRevenue: 2847500,
  totalGST: 427125,
  totalDiscounts: 142375,
  netRevenue: 2705125,
  averageOrderValue: 2169,
  totalOrders: 1247,
  topProducts: [
    { productId: 'prod-1', productName: 'Organic Fertilizer NPK 20-20-20', quantity: 450, revenue: 675000, percentage: 23.7 },
    { productId: 'prod-2', productName: 'Hybrid Maize Seeds', quantity: 320, revenue: 480000, percentage: 16.9 },
    { productId: 'prod-3', productName: 'Pesticide - Cypermethrin', quantity: 280, revenue: 420000, percentage: 14.8 },
    { productId: 'prod-4', productName: 'Bio Pesticide - Neem Oil', quantity: 250, revenue: 375000, percentage: 13.2 },
    { productId: 'prod-5', productName: 'Micronutrient Mix', quantity: 200, revenue: 300000, percentage: 10.6 }
  ],
  topCustomers: [
    { customerId: 'cust-1', customerName: 'Rajesh Kumar', totalOrders: 45, totalSpent: 125000, averageOrderValue: 2778 },
    { customerId: 'cust-2', customerName: 'Priya Sharma', totalOrders: 38, totalSpent: 98000, averageOrderValue: 2579 },
    { customerId: 'cust-3', customerName: 'Amit Patel', totalOrders: 32, totalSpent: 85000, averageOrderValue: 2656 },
    { customerId: 'cust-4', customerName: 'Sita Devi', totalOrders: 28, totalSpent: 72000, averageOrderValue: 2571 },
    { customerId: 'cust-5', customerName: 'Vijay Singh', totalOrders: 25, totalSpent: 65000, averageOrderValue: 2600 }
  ],
  monthlyTrends: [
    { month: 'Jan', sales: 98, revenue: 225000, orders: 98 },
    { month: 'Feb', sales: 105, revenue: 242000, orders: 105 },
    { month: 'Mar', sales: 112, revenue: 258000, orders: 112 },
    { month: 'Apr', sales: 108, revenue: 248000, orders: 108 },
    { month: 'May', sales: 115, revenue: 265000, orders: 115 },
    { month: 'Jun', sales: 120, revenue: 276000, orders: 120 },
    { month: 'Jul', sales: 118, revenue: 272000, orders: 118 },
    { month: 'Aug', sales: 125, revenue: 288000, orders: 125 },
    { month: 'Sep', sales: 122, revenue: 281000, orders: 122 },
    { month: 'Oct', sales: 130, revenue: 299000, orders: 130 },
    { month: 'Nov', sales: 128, revenue: 295000, orders: 128 },
    { month: 'Dec', sales: 135, revenue: 310000, orders: 135 }
  ],
  categoryBreakdown: [
    { category: 'Fertilizers', sales: 450, revenue: 675000, percentage: 23.7 },
    { category: 'Seeds', sales: 320, revenue: 480000, percentage: 16.9 },
    { category: 'Pesticides', sales: 530, revenue: 795000, percentage: 27.9 },
    { category: 'Micronutrients', sales: 200, revenue: 300000, percentage: 10.6 },
    { category: 'Tools & Equipment', sales: 180, revenue: 270000, percentage: 9.5 },
    { category: 'Irrigation', sales: 120, revenue: 180000, percentage: 6.3 },
    { category: 'Others', sales: 147, revenue: 220500, percentage: 5.1 }
  ],
  paymentMethodBreakdown: [
    { method: 'Cash', count: 623, amount: 1418750, percentage: 50.0 },
    { method: 'UPI', count: 374, amount: 854250, percentage: 30.0 },
    { method: 'Card', count: 187, amount: 427125, percentage: 15.0 },
    { method: 'Bank Transfer', count: 63, amount: 144000, percentage: 5.0 }
  ]
}

// Sample Inventory Report Data
export const sampleInventoryReportData: InventoryReportData = {
  totalProducts: 156,
  totalValue: 1850000,
  lowStockItems: [
    { productId: 'prod-1', productName: 'Organic Fertilizer NPK 20-20-20', currentStock: 25, minStock: 50, category: 'Fertilizers', value: 37500 },
    { productId: 'prod-3', productName: 'Pesticide - Cypermethrin', currentStock: 15, minStock: 30, category: 'Pesticides', value: 22500 },
    { productId: 'prod-5', productName: 'Micronutrient Mix', currentStock: 8, minStock: 20, category: 'Micronutrients', value: 12000 },
    { productId: 'prod-7', productName: 'Garden Tools Set', currentStock: 12, minStock: 25, category: 'Tools & Equipment', value: 18000 },
    { productId: 'prod-9', productName: 'Soil Testing Kit', currentStock: 5, minStock: 15, category: 'Others', value: 7500 }
  ],
  outOfStockItems: [
    { productId: 'prod-11', productName: 'Specialty Seeds Mix', category: 'Seeds', lastRestocked: '2024-01-15', daysOutOfStock: 45 },
    { productId: 'prod-13', productName: 'Organic Pest Control', category: 'Pesticides', lastRestocked: '2024-02-01', daysOutOfStock: 32 },
    { productId: 'prod-15', productName: 'Premium Fertilizer', category: 'Fertilizers', lastRestocked: '2024-01-20', daysOutOfStock: 40 }
  ],
  categoryDistribution: [
    { category: 'Fertilizers', productCount: 35, totalValue: 525000, percentage: 28.4 },
    { category: 'Seeds', productCount: 28, totalValue: 420000, percentage: 22.7 },
    { category: 'Pesticides', productCount: 32, totalValue: 480000, percentage: 25.9 },
    { category: 'Micronutrients', productCount: 18, totalValue: 270000, percentage: 14.6 },
    { category: 'Tools & Equipment', productCount: 25, totalValue: 375000, percentage: 20.3 },
    { category: 'Irrigation', productCount: 12, totalValue: 180000, percentage: 9.7 },
    { category: 'Others', productCount: 6, totalValue: 90000, percentage: 4.9 }
  ],
  stockValueByCategory: [
    { category: 'Fertilizers', totalValue: 525000, productCount: 35, averageValue: 15000 },
    { category: 'Seeds', totalValue: 420000, productCount: 28, averageValue: 15000 },
    { category: 'Pesticides', totalValue: 480000, productCount: 32, averageValue: 15000 },
    { category: 'Micronutrients', totalValue: 270000, productCount: 18, averageValue: 15000 },
    { category: 'Tools & Equipment', totalValue: 375000, productCount: 25, averageValue: 15000 },
    { category: 'Irrigation', totalValue: 180000, productCount: 12, averageValue: 15000 },
    { category: 'Others', totalValue: 90000, productCount: 6, averageValue: 15000 }
  ],
  stockMovement: [
    { productId: 'prod-1', productName: 'Organic Fertilizer NPK 20-20-20', type: 'in', quantity: 100, date: '2024-03-15', reference: 'PO-2024-001' },
    { productId: 'prod-2', productName: 'Hybrid Maize Seeds', type: 'out', quantity: 50, date: '2024-03-14', reference: 'SO-2024-156' },
    { productId: 'prod-3', productName: 'Pesticide - Cypermethrin', type: 'in', quantity: 75, date: '2024-03-13', reference: 'PO-2024-002' },
    { productId: 'prod-4', productName: 'Bio Pesticide - Neem Oil', type: 'out', quantity: 30, date: '2024-03-12', reference: 'SO-2024-155' },
    { productId: 'prod-5', productName: 'Micronutrient Mix', type: 'in', quantity: 60, date: '2024-03-11', reference: 'PO-2024-003' }
  ]
}

// Sample Financial Report Data
export const sampleFinancialReportData: FinancialReportData = {
  totalRevenue: 2847500,
  totalExpenses: 1987500,
  grossProfit: 860000,
  netProfit: 645000,
  profitMargin: 22.7,
  cashFlow: [
    { date: '2024-03-15', type: 'inflow', category: 'Sales', amount: 125000, description: 'Daily sales collection' },
    { date: '2024-03-15', type: 'outflow', category: 'Purchases', amount: 85000, description: 'Inventory restocking' },
    { date: '2024-03-14', type: 'inflow', category: 'Customer Payment', amount: 75000, description: 'Outstanding dues collection' },
    { date: '2024-03-14', type: 'outflow', category: 'Operating Expenses', amount: 25000, description: 'Utilities and maintenance' },
    { date: '2024-03-13', type: 'inflow', category: 'Sales', amount: 118000, description: 'Daily sales collection' },
    { date: '2024-03-13', type: 'outflow', category: 'Dealer Payment', amount: 60000, description: 'Monthly dealer settlement' }
  ],
  outstandingDues: [
    { customerId: 'cust-1', customerName: 'Rajesh Kumar', amount: 25000, daysOverdue: 15, lastPayment: '2024-02-28' },
    { customerId: 'cust-2', customerName: 'Priya Sharma', amount: 18000, daysOverdue: 12, lastPayment: '2024-03-03' },
    { customerId: 'cust-3', customerName: 'Amit Patel', amount: 32000, daysOverdue: 8, lastPayment: '2024-03-07' },
    { customerId: 'cust-4', customerName: 'Sita Devi', amount: 15000, daysOverdue: 5, lastPayment: '2024-03-10' },
    { customerId: 'cust-5', customerName: 'Vijay Singh', amount: 22000, daysOverdue: 3, lastPayment: '2024-03-12' }
  ],
  dealerPayments: [
    { dealerId: 'dealer-1', dealerName: 'Kumar Agro Solutions', totalPurchases: 450000, totalPaid: 420000, outstandingAmount: 30000, lastPayment: '2024-03-01' },
    { dealerId: 'dealer-2', dealerName: 'Sharma Seeds & Fertilizers', totalPurchases: 380000, totalPaid: 350000, outstandingAmount: 30000, lastPayment: '2024-03-05' },
    { dealerId: 'dealer-3', dealerName: 'Patel Pesticides Ltd', totalPurchases: 320000, totalPaid: 300000, outstandingAmount: 20000, lastPayment: '2024-03-08' },
    { dealerId: 'dealer-4', dealerName: 'Green Earth Products', totalPurchases: 280000, totalPaid: 250000, outstandingAmount: 30000, lastPayment: '2024-02-28' },
    { dealerId: 'dealer-5', dealerName: 'Modern Farming Solutions', totalPurchases: 220000, totalPaid: 200000, outstandingAmount: 20000, lastPayment: '2024-03-10' }
  ],
  monthlyProfitability: [
    { month: 'Jan', revenue: 225000, expenses: 157500, profit: 67500, margin: 30.0 },
    { month: 'Feb', revenue: 242000, expenses: 169400, profit: 72600, margin: 30.0 },
    { month: 'Mar', revenue: 258000, expenses: 180600, profit: 77400, margin: 30.0 },
    { month: 'Apr', revenue: 248000, expenses: 173600, profit: 74400, margin: 30.0 },
    { month: 'May', revenue: 265000, expenses: 185500, profit: 79500, margin: 30.0 },
    { month: 'Jun', revenue: 276000, expenses: 193200, profit: 82800, margin: 30.0 },
    { month: 'Jul', revenue: 272000, expenses: 190400, profit: 81600, margin: 30.0 },
    { month: 'Aug', revenue: 288000, expenses: 201600, profit: 86400, margin: 30.0 },
    { month: 'Sep', revenue: 281000, expenses: 196700, profit: 84300, margin: 30.0 },
    { month: 'Oct', revenue: 299000, expenses: 209300, profit: 89700, margin: 30.0 },
    { month: 'Nov', revenue: 295000, expenses: 206500, profit: 88500, margin: 30.0 },
    { month: 'Dec', revenue: 310000, expenses: 217000, profit: 93000, margin: 30.0 }
  ]
}

// Sample Customer Analytics Data
export const sampleCustomerAnalyticsData: CustomerAnalyticsData = {
  totalCustomers: 1247,
  activeCustomers: 892,
  newCustomers: 156,
  customerRetention: 71.5,
  averageCustomerValue: 2284,
  customerSegments: [
    { segment: 'Premium', count: 124, percentage: 9.9, averageValue: 4500 },
    { segment: 'Regular', count: 498, percentage: 39.9, averageValue: 2800 },
    { segment: 'Occasional', count: 374, percentage: 30.0, averageValue: 1800 },
    { segment: 'New', count: 156, percentage: 12.5, averageValue: 1200 },
    { segment: 'Inactive', count: 95, percentage: 7.6, averageValue: 800 }
  ],
  customerLifetimeValue: [
    { customerId: 'cust-1', customerName: 'Rajesh Kumar', totalOrders: 45, totalSpent: 125000, firstOrder: '2020-03-15', lastOrder: '2024-03-14', lifetimeValue: 125000 },
    { customerId: 'cust-2', customerName: 'Priya Sharma', totalOrders: 38, totalSpent: 98000, firstOrder: '2020-06-22', lastOrder: '2024-03-12', lifetimeValue: 98000 },
    { customerId: 'cust-3', customerName: 'Amit Patel', totalOrders: 32, totalSpent: 85000, firstOrder: '2021-01-10', lastOrder: '2024-03-10', lifetimeValue: 85000 },
    { customerId: 'cust-4', customerName: 'Sita Devi', totalOrders: 28, totalSpent: 72000, firstOrder: '2021-03-18', lastOrder: '2024-03-08', lifetimeValue: 72000 },
    { customerId: 'cust-5', customerName: 'Vijay Singh', totalOrders: 25, totalSpent: 65000, firstOrder: '2021-05-05', lastOrder: '2024-03-05', lifetimeValue: 65000 }
  ],
  geographicDistribution: [
    { state: 'Maharashtra', customerCount: 298, totalRevenue: 685400, percentage: 23.9 },
    { state: 'Karnataka', customerCount: 187, totalRevenue: 430100, percentage: 15.1 },
    { state: 'Tamil Nadu', customerCount: 156, totalRevenue: 358800, percentage: 12.6 },
    { state: 'Andhra Pradesh', customerCount: 134, totalRevenue: 308200, percentage: 10.8 },
    { state: 'Telangana', customerCount: 112, totalRevenue: 257600, percentage: 9.1 },
    { state: 'Gujarat', customerCount: 98, totalRevenue: 225400, percentage: 7.9 },
    { state: 'Rajasthan', customerCount: 87, totalRevenue: 200100, percentage: 7.0 },
    { state: 'Others', customerCount: 255, totalRevenue: 381900, percentage: 13.6 }
  ]
}

// Function to generate report data based on filters
export const generateReportData = (category: string, _filters: any) => {
  switch (category) {
    case 'sales':
      return sampleSalesReportData
    case 'inventory':
      return sampleInventoryReportData
    case 'financial':
      return sampleFinancialReportData
    case 'customer':
      return sampleCustomerAnalyticsData
    default:
      return sampleSalesReportData
  }
}
