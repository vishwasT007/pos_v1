import React from 'react'
import { TrendingUp, Users, Package, DollarSign, Download, BarChart3 } from 'lucide-react'
import { SalesReportData } from '../types/reports.types'
import { formatCurrency, formatNumber, formatPercentage } from '../utils/reportsHelpers'

interface SalesReportProps {
  data: SalesReportData
  onExport: (format: 'pdf' | 'excel' | 'csv') => void
}

const SalesReport: React.FC<SalesReportProps> = ({ data, onExport }) => {
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onExport(format)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sales Report</h2>
          <p className="text-gray-600">Comprehensive analysis of sales performance and trends</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={() => handleExport('excel')}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(data.totalSales)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.totalRevenue)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(data.totalOrders)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.averageOrderValue)}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Total GST</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(data.totalGST)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Total Discounts</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(data.totalDiscounts)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Net Revenue</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(data.netRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Top Products by Revenue</h3>
        <div className="space-y-4">
          {data.topProducts.map((product, index) => (
            <div key={product.productId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{product.productName}</p>
                  <p className="text-sm text-gray-600">Quantity: {formatNumber(product.quantity)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(product.revenue)}</p>
                <p className="text-sm text-gray-600">{formatPercentage(product.percentage)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Customers */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Top Customers</h3>
        <div className="space-y-4">
          {data.topCustomers.map((customer, index) => (
            <div key={customer.customerId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{customer.customerName}</p>
                  <p className="text-sm text-gray-600">Orders: {customer.totalOrders}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(customer.totalSpent)}</p>
                <p className="text-sm text-gray-600">Avg: {formatCurrency(customer.averageOrderValue)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Sales by Category</h3>
        <div className="space-y-4">
          {data.categoryBreakdown.map((category) => (
            <div key={category.category} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="font-medium text-gray-900">{category.category}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-gray-600">{formatNumber(category.sales)} sales</span>
                <span className="font-medium text-gray-900">{formatCurrency(category.revenue)}</span>
                <span className="text-sm text-gray-500">{formatPercentage(category.percentage)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Method Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Methods</h3>
        <div className="space-y-4">
          {data.paymentMethodBreakdown.map((method) => (
            <div key={method.method} className="flex items-center justify-between">
              <span className="font-medium text-gray-900">{method.method}</span>
              <div className="flex items-center gap-6">
                <span className="text-gray-600">{formatNumber(method.count)} transactions</span>
                <span className="font-medium text-gray-900">{formatCurrency(method.amount)}</span>
                <span className="text-sm text-gray-500">{formatPercentage(method.percentage)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trends Chart Placeholder */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Monthly Trends</h3>
          <BarChart3 className="w-5 h-5 text-gray-400" />
        </div>
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Chart visualization will be implemented here</p>
            <p className="text-sm">Monthly sales, revenue, and orders trends</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalesReport
