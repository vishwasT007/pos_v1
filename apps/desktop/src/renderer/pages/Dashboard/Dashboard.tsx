import React, { useState, useEffect } from 'react'
import { Button } from '@krushi-kendra/ui'
import { 
  Plus, 
  ShoppingCart, 
  Package, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Calendar,
  DollarSign,
  BarChart3,
  FileText,
  Settings,
  RefreshCw
} from 'lucide-react'

interface DashboardStats {
  totalSales: number
  totalProducts: number
  totalCustomers: number
  totalDealers: number
  lowStockItems: number
  outOfStockItems: number
  todaySales: number
  monthlySales: number
  pendingPayments: number
  totalValue: number
}

interface RecentActivity {
  id: string
  type: 'sale' | 'purchase' | 'payment' | 'stock_update'
  title: string
  description: string
  amount?: number
  timestamp: Date
  status: 'completed' | 'pending' | 'failed'
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalSales: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalDealers: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    todaySales: 0,
    monthlySales: 0,
    pendingPayments: 0,
    totalValue: 0
  })
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today')

  // Mock data - in real app, this would come from database
  useEffect(() => {
    const mockStats: DashboardStats = {
      totalSales: 1250000,
      totalProducts: 156,
      totalCustomers: 89,
      totalDealers: 23,
      lowStockItems: 12,
      outOfStockItems: 3,
      todaySales: 45250,
      monthlySales: 285000,
      pendingPayments: 67500,
      totalValue: 890000
    }
    setStats(mockStats)

    const mockActivities: RecentActivity[] = [
      {
        id: '1',
        type: 'sale',
        title: 'New Sale - BILL-001',
        description: 'NPK Fertilizer sold to Ram Kumar',
        amount: 5775,
        timestamp: new Date('2024-01-15T14:30:00'),
        status: 'completed'
      },
      {
        id: '2',
        type: 'purchase',
        title: 'Stock Purchase',
        description: 'Received 100kg NPK Fertilizer from ABC Agro',
        amount: 100000,
        timestamp: new Date('2024-01-15T12:00:00'),
        status: 'completed'
      },
      {
        id: '3',
        type: 'payment',
        title: 'Payment Received',
        description: 'Cash payment from Ram Kumar',
        amount: 5775,
        timestamp: new Date('2024-01-15T14:35:00'),
        status: 'completed'
      },
      {
        id: '4',
        type: 'stock_update',
        title: 'Low Stock Alert',
        description: 'Glyphosate Herbicide stock below threshold',
        timestamp: new Date('2024-01-15T10:00:00'),
        status: 'pending'
      }
    ]
    setRecentActivities(mockActivities)
  }, [])

  const refreshData = async () => {
    setLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setLoading(false)
  }

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`

  const formatNumber = (num: number) => num.toLocaleString('en-IN')

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'sale': return <ShoppingCart className="w-4 h-4 text-green-600" />
      case 'purchase': return <Package className="w-4 h-4 text-blue-600" />
      case 'payment': return <DollarSign className="w-4 h-4 text-purple-600" />
      case 'stock_update': return <AlertTriangle className="w-4 h-4 text-orange-600" />
      default: return <FileText className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-orange-600 bg-orange-100'
      case 'failed': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const quickActions = [
    {
      title: 'New Sale',
      description: 'Create a new sales invoice',
      icon: <ShoppingCart className="w-6 h-6" />,
      color: 'bg-green-500 hover:bg-green-600',
      action: () => window.location.href = '/sales'
    },
    {
      title: 'Add Product',
      description: 'Add new product to inventory',
      icon: <Package className="w-6 h-6" />,
      color: 'bg-blue-500 hover:bg-blue-600',
      action: () => window.location.href = '/products'
    },
    {
      title: 'New Customer',
      description: 'Add new customer',
      icon: <Users className="w-6 h-6" />,
      color: 'bg-purple-500 hover:bg-purple-600',
      action: () => window.location.href = '/customers'
    },
    {
      title: 'Reports',
      description: 'View business reports',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'bg-orange-500 hover:bg-orange-600',
      action: () => window.location.href = '/reports'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your business today.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as 'today' | 'week' | 'month')}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <Button
            variant="outline"
            onClick={refreshData}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className={`${action.color} text-white rounded-lg p-6 text-left transition-all duration-200 transform hover:scale-105 hover:shadow-lg`}
          >
            <div className="mb-3">{action.icon}</div>
            <h3 className="font-semibold text-lg mb-1">{action.title}</h3>
            <p className="text-sm opacity-90">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Today's Sales</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.todaySales)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600">+12.5%</span>
            <span className="text-sm text-gray-500 ml-1">from yesterday</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalProducts)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-orange-600">{stats.lowStockItems}</span>
            <span className="text-sm text-gray-500 ml-1">low stock items</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalCustomers)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600">+3</span>
            <span className="text-sm text-gray-500 ml-1">new this month</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Payments</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.pendingPayments)}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-orange-600">8</span>
            <span className="text-sm text-gray-500 ml-1">pending invoices</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Inventory Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalValue)}</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
              <BarChart3 className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600">+5.2%</span>
            <span className="text-sm text-gray-500 ml-1">from last month</span>
          </div>
        </div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Sales Trend</h3>
            <select className="text-sm border border-gray-300 rounded px-2 py-1">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 3 months</option>
            </select>
          </div>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Sales chart will be displayed here</p>
              <p className="text-sm">Integration with charting library pending</p>
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Selling Products</h3>
          <div className="space-y-3">
            {[
              { name: 'NPK Fertilizer 20-20-20', sales: 125, revenue: 137500 },
              { name: 'Glyphosate Herbicide', sales: 89, revenue: 64080 },
              { name: 'Hybrid Corn Seeds', sales: 67, revenue: 26800 },
              { name: 'Organic Pesticide', sales: 45, revenue: 22500 }
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.sales} units sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">{formatCurrency(product.revenue)}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(product.revenue / product.sales)}/unit</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {activity.timestamp.toLocaleTimeString()}
                      </span>
                      {activity.amount && (
                        <span className="text-xs font-medium text-gray-900">
                          {formatCurrency(activity.amount)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm">
                View All Activities
              </Button>
            </div>
          </div>
        </div>

        {/* Alerts and Notifications */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Alerts & Notifications</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {stats.lowStockItems > 0 && (
                <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-800">Low Stock Alert</p>
                    <p className="text-sm text-orange-700">
                      {stats.lowStockItems} products are running low on stock
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      View Details
                    </Button>
                  </div>
                </div>
              )}

              {stats.outOfStockItems > 0 && (
                <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
                  <Package className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-800">Out of Stock</p>
                    <p className="text-sm text-red-700">
                      {stats.outOfStockItems} products are completely out of stock
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Restock Now
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Monthly Report Due</p>
                  <p className="text-sm text-blue-700">
                    Generate your monthly sales and inventory report
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Generate Report
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-800">Sales Target Achieved</p>
                  <p className="text-sm text-green-700">
                    Congratulations! You've achieved 85% of your monthly sales target
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    View Progress
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlySales)}</p>
            <p className="text-sm text-gray-600">Monthly Sales</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{formatNumber(stats.totalDealers)}</p>
            <p className="text-sm text-gray-600">Active Dealers</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">{formatNumber(stats.totalProducts)}</p>
            <p className="text-sm text-gray-600">Total Products</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-orange-600">{formatCurrency(stats.totalValue)}</p>
            <p className="text-sm text-gray-600">Inventory Value</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
