import React from 'react'
import { ShoppingCart, TrendingUp, DollarSign, CreditCard, BarChart3, AlertTriangle } from 'lucide-react'
import { PurchaseStats as PurchaseStatsType } from '../types/purchase.types'
import { formatCurrency } from '../utils/purchaseHelpers'

interface PurchaseStatsProps {
  stats: PurchaseStatsType
}

const PurchaseStats: React.FC<PurchaseStatsProps> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Purchases',
      value: stats.totalPurchases,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Total Amount',
      value: formatCurrency(stats.totalAmount),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Paid',
      value: formatCurrency(stats.totalPaid),
      icon: CreditCard,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Outstanding',
      value: formatCurrency(stats.totalOutstanding),
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900">Financial Summary</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Total Advance</span>
              <span className="font-semibold text-green-600">{formatCurrency(stats.totalAdvance)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Pending Deliveries</span>
              <span className="font-semibold text-blue-600">{stats.pendingDeliveries}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Pending Amount</span>
              <span className="font-semibold text-orange-600">{formatCurrency(stats.pendingAmount)}</span>
            </div>
          </div>
        </div>

        {/* Payment Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">Payment Overview</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Paid Amount</span>
              <span className="font-semibold text-green-600">{formatCurrency(stats.totalPaid)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Outstanding</span>
              <span className="font-semibold text-red-600">{formatCurrency(stats.totalOutstanding)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">Advance</span>
              <span className="font-semibold text-blue-600">{formatCurrency(stats.totalAdvance)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-medium text-gray-900">Quick Insights</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600">Payment Rate</p>
            <p className="text-2xl font-bold text-blue-600">
              {stats.totalAmount > 0 ? ((stats.totalPaid / stats.totalAmount) * 100).toFixed(1) : 0}%
            </p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Avg Purchase Value</p>
            <p className="text-2xl font-bold text-green-600">
              {stats.totalPurchases > 0 ? formatCurrency(stats.totalAmount / stats.totalPurchases) : '₹0'}
            </p>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <p className="text-sm text-gray-600">Pending Ratio</p>
            <p className="text-2xl font-bold text-orange-600">
              {stats.totalAmount > 0 ? ((stats.pendingAmount / stats.totalAmount) * 100).toFixed(1) : 0}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PurchaseStats
