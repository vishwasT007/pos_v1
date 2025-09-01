import React, { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  Package, 
  Users, 
  ShoppingCart, 
  DollarSign,
  AlertTriangle,
  Clock,
  CheckCircle,
  RefreshCw,
  Database
} from 'lucide-react'

interface DashboardStats {
  totalProducts: number
  totalCustomers: number
  totalSales: number
  lowStockProducts: number
  expiringProducts: number
  pendingPayments: number
  todaySales: number
  monthlyRevenue: number
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalCustomers: 0,
    totalSales: 0,
    lowStockProducts: 0,
    expiringProducts: 0,
    pendingPayments: 0,
    todaySales: 0,
    monthlyRevenue: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [hasData, setHasData] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)

  // Simulate loading demo data
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      setLastUpdated(new Date())
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  const handleSeedDemoData = async () => {
    try {
      setIsSeeding(true)
      // Simulate seeding delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Set demo data
      setStats({
        totalProducts: 10,
        totalCustomers: 5,
        totalSales: 15,
        lowStockProducts: 2,
        expiringProducts: 1,
        pendingPayments: 3,
        todaySales: 2,
        monthlyRevenue: 45000
      })
      
      setHasData(true)
      setLastUpdated(new Date())
      alert('Demo data loaded successfully! The dashboard now shows sample data.')
    } catch (error) {
      console.error('Failed to seed demo data:', error)
      alert('Failed to seed demo data. Please try again.')
    } finally {
      setIsSeeding(false)
    }
  }

  const handleClearDemoData = async () => {
    if (confirm('Are you sure you want to clear all demo data? This action cannot be undone.')) {
      setHasData(false)
      setStats({
        totalProducts: 0,
        totalCustomers: 0,
        totalSales: 0,
        lowStockProducts: 0,
        expiringProducts: 0,
        pendingPayments: 0,
        todaySales: 0,
        monthlyRevenue: 0
      })
      alert('Demo data cleared successfully!')
    }
  }

  const handleRefresh = async () => {
    setLastUpdated(new Date())
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  const getStatusColor = (value: number, threshold: number): string => {
    if (value === 0) return 'text-gray-500'
    if (value <= threshold) return 'text-red-500'
    if (value <= threshold * 2) return 'text-yellow-500'
    return 'text-green-500'
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome to Krushi Kendra Management
            {lastUpdated && (
              <span className="ml-2 text-sm text-gray-400">
                • Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Demo Data Controls */}
          {!hasData ? (
            <button
              onClick={handleSeedDemoData}
              disabled={isSeeding}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Database className="w-4 h-4" />
              {isSeeding ? 'Loading...' : 'Load Demo Data'}
            </button>
          ) : (
            <button
              onClick={handleClearDemoData}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Database className="w-4 h-4" />
              Clear Demo Data
            </button>
          )}
          
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Demo Data Notice */}
      {!hasData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">No Data Available</h3>
              <p className="text-sm text-blue-600">
                Click "Load Demo Data" to populate the dashboard with sample data for testing the offline functionality.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Products */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-gray-600">In Stock</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCustomers}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Users className="w-4 h-4 text-blue-500 mr-1" />
            <span className="text-gray-600">Registered</span>
          </div>
        </div>

        {/* Total Sales */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSales}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-gray-600">Transactions</span>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.monthlyRevenue)}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-gray-600">This Month</span>
          </div>
        </div>
      </div>

      {/* Alerts and Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Alerts</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <div>
                  <p className="font-medium text-red-800">Low Stock Products</p>
                  <p className="text-sm text-red-600">
                    {stats.lowStockProducts} products need restocking
                  </p>
                </div>
              </div>
              <span className={`text-lg font-bold ${getStatusColor(stats.lowStockProducts, 5)}`}>
                {stats.lowStockProducts}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-800">Expiring Products</p>
                  <p className="text-sm text-yellow-600">
                    {stats.expiringProducts} products expiring soon
                  </p>
                </div>
              </div>
              <span className={`text-lg font-bold ${getStatusColor(stats.expiringProducts, 10)}`}>
                {stats.expiringProducts}
              </span>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-800">Today's Sales</p>
                  <p className="text-sm text-blue-600">Sales transactions today</p>
                </div>
              </div>
              <span className="text-lg font-bold text-blue-600">
                {stats.todaySales}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-medium text-orange-800">Pending Payments</p>
                  <p className="text-sm text-orange-600">Awaiting payment collection</p>
                </div>
              </div>
              <span className="text-lg font-bold text-orange-600">
                {stats.pendingPayments}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-colors">
            <Package className="w-6 h-6 text-green-600" />
            <span className="text-sm font-medium text-green-800">Add Product</span>
          </button>
          
          <button className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
            <ShoppingCart className="w-6 h-6 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">New Sale</span>
          </button>
          
          <button className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
            <Users className="w-6 h-6 text-purple-600" />
            <span className="text-sm font-medium text-purple-800">Add Customer</span>
          </button>
          
          <button className="flex flex-col items-center gap-2 p-4 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors">
            <TrendingUp className="w-6 h-6 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">View Reports</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
