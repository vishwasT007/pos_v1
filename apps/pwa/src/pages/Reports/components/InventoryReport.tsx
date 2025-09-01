import React from 'react'
import { Package, AlertTriangle, TrendingDown, DollarSign, Download, BarChart3 } from 'lucide-react'
import { InventoryReportData } from '../types/reports.types'
import { formatCurrency, formatNumber, formatPercentage } from '../utils/reportsHelpers'

interface InventoryReportProps {
  data: InventoryReportData
  onExport: (format: 'pdf' | 'excel' | 'csv') => void
}

const InventoryReport: React.FC<InventoryReportProps> = ({ data, onExport }) => {
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onExport(format)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Inventory Report</h2>
          <p className="text-gray-600">Comprehensive analysis of stock levels and inventory value</p>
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
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(data.totalProducts)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.totalValue)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-orange-600">{formatNumber(data.lowStockItems.length)}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{formatNumber(data.outOfStockItems.length)}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Low Stock Alerts
        </h3>
        <div className="space-y-4">
          {data.lowStockItems.map((item, index) => (
            <div key={item.productId} className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">{item.category}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Current Stock</p>
                    <p className="font-medium text-orange-600">{formatNumber(item.currentStock)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Min Stock</p>
                    <p className="font-medium text-gray-900">{formatNumber(item.minStock)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Value</p>
                    <p className="font-medium text-gray-900">{formatCurrency(item.value)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Out of Stock Items */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-red-600" />
          Out of Stock Items
        </h3>
        <div className="space-y-4">
          {data.outOfStockItems.map((item, index) => (
            <div key={item.productId} className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">{item.category}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Last Restocked</p>
                    <p className="font-medium text-gray-900">{item.lastRestocked}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Days Out</p>
                    <p className="font-medium text-red-600">{item.daysOutOfStock}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Distribution */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Inventory by Category</h3>
        <div className="space-y-4">
          {data.categoryDistribution.map((category) => (
            <div key={category.category} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="font-medium text-gray-900">{category.category}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-gray-600">{formatNumber(category.productCount)} products</span>
                <span className="font-medium text-gray-900">{formatCurrency(category.totalValue)}</span>
                <span className="text-sm text-gray-500">{formatPercentage(category.percentage)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stock Value by Category */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Stock Value by Category</h3>
        <div className="space-y-4">
          {data.stockValueByCategory.map((category) => (
            <div key={category.category} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{category.category}</span>
              <div className="flex items-center gap-6">
                <span className="text-gray-600">{formatNumber(category.productCount)} products</span>
                <span className="font-medium text-gray-900">{formatCurrency(category.totalValue)}</span>
                <span className="text-sm text-gray-500">Avg: {formatCurrency(category.averageValue)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Stock Movement */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Stock Movement</h3>
        <div className="space-y-4">
          {data.stockMovement.map((movement, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                  movement.type === 'in' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {movement.type === 'in' ? '+' : '-'}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{movement.productName}</p>
                  <p className="text-sm text-gray-600">Ref: {movement.reference}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Quantity</p>
                    <p className={`font-medium ${
                      movement.type === 'in' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {movement.type === 'in' ? '+' : '-'}{formatNumber(movement.quantity)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium text-gray-900">{movement.date}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inventory Chart Placeholder */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Inventory Trends</h3>
          <BarChart3 className="w-5 h-5 text-gray-400" />
        </div>
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Chart visualization will be implemented here</p>
            <p className="text-sm">Stock levels, value trends, and movement patterns</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InventoryReport
