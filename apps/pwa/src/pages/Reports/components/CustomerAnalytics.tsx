import React from 'react'
import { Users, UserPlus, TrendingUp, DollarSign, Download, BarChart3, MapPin, Star } from 'lucide-react'
import { CustomerAnalyticsData } from '../types/reports.types'
import { formatCurrency, formatNumber, formatPercentage, formatDate } from '../utils/reportsHelpers'

interface CustomerAnalyticsProps {
  data: CustomerAnalyticsData
  onExport: (format: 'pdf' | 'excel' | 'csv') => void
}

const CustomerAnalytics: React.FC<CustomerAnalyticsProps> = ({ data, onExport }) => {
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onExport(format)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Customer Analytics</h2>
          <p className="text-gray-600">Comprehensive analysis of customer behavior and insights</p>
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

      {/* Key Customer Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(data.totalCustomers)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Customers</p>
              <p className="text-2xl font-bold text-green-600">{formatNumber(data.activeCustomers)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">New Customers</p>
              <p className="text-2xl font-bold text-purple-600">{formatNumber(data.newCustomers)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <UserPlus className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Customer Value</p>
              <p className="text-2xl font-bold text-orange-600">{formatCurrency(data.averageCustomerValue)}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Customer Retention & Growth */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Retention & Growth</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Retention Rate</p>
            <p className="text-2xl font-bold text-green-600">{formatPercentage(data.customerRetention)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Growth Rate</p>
            <p className="text-xl font-bold text-blue-600">+12.5%</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Churn Rate</p>
            <p className="text-xl font-bold text-red-600">8.2%</p>
          </div>
        </div>
      </div>

      {/* Customer Segments */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Segmentation</h3>
        <div className="space-y-4">
          {data.customerSegments.map((segment) => (
            <div key={segment.segment} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className={`w-4 h-4 rounded-full ${
                  segment.segment === 'Premium' ? 'bg-purple-500' :
                  segment.segment === 'Regular' ? 'bg-blue-500' :
                  segment.segment === 'Occasional' ? 'bg-green-500' :
                  segment.segment === 'New' ? 'bg-yellow-500' : 'bg-gray-500'
                }`}></div>
                <div>
                  <span className="font-medium text-gray-900">{segment.segment}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">{formatNumber(segment.count)} customers</span>
                    <span className="text-sm text-gray-500">({formatPercentage(segment.percentage)})</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(segment.averageValue)}</p>
                <p className="text-sm text-gray-600">avg value</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Customers by Lifetime Value */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-600" />
          Top Customers by Lifetime Value
        </h3>
        <div className="space-y-4">
          {data.customerLifetimeValue.map((customer, index) => (
            <div key={customer.customerId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{customer.customerName}</p>
                  <p className="text-sm text-gray-600">{formatNumber(customer.totalOrders)} orders</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Total Spent</p>
                    <p className="font-medium text-gray-900">{formatCurrency(customer.totalSpent)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Lifetime Value</p>
                    <p className="font-medium text-green-600">{formatCurrency(customer.lifetimeValue)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">First Order</p>
                    <p className="font-medium text-gray-900">{formatDate(customer.firstOrder)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Last Order</p>
                    <p className="font-medium text-gray-900">{formatDate(customer.lastOrder)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Geographic Distribution */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-600" />
          Geographic Distribution
        </h3>
        <div className="space-y-4">
          {data.geographicDistribution.map((location) => (
            <div key={location.state} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="font-medium text-gray-900">{location.state}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-gray-600">{formatNumber(location.customerCount)} customers</span>
                <span className="font-medium text-gray-900">{formatCurrency(location.totalRevenue)}</span>
                <span className="text-sm text-gray-500">{formatPercentage(location.percentage)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Behavior Insights */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Behavior Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Purchase Frequency</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-blue-700">High Frequency (Monthly)</span>
                <span className="text-sm font-medium text-blue-900">35%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-blue-700">Medium Frequency (Quarterly)</span>
                <span className="text-sm font-medium text-blue-900">45%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-blue-700">Low Frequency (Yearly)</span>
                <span className="text-sm font-medium text-blue-900">20%</span>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">Customer Satisfaction</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Very Satisfied</span>
                <span className="text-sm font-medium text-green-900">42%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Satisfied</span>
                <span className="text-sm font-medium text-green-900">38%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Neutral</span>
                <span className="text-sm font-medium text-green-900">15%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-green-700">Dissatisfied</span>
                <span className="text-sm font-medium text-green-900">5%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Analytics Chart Placeholder */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Customer Trends</h3>
          <BarChart3 className="w-5 h-5 text-gray-400" />
        </div>
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Chart visualization will be implemented here</p>
            <p className="text-sm">Customer growth, retention, and value trends</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerAnalytics
