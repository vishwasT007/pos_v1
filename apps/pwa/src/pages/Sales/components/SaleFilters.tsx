import React, { useState } from 'react'
import { Search, Filter, X, Calendar, SortAsc, SortDesc } from 'lucide-react'
import { SaleFilters as SaleFiltersType, SortField } from '../types/sales.types'
import { CUSTOMER_TYPES, BILL_TYPES, PAYMENT_METHODS, PAYMENT_STATUSES, SORT_FIELDS, SORT_ORDERS } from '../types/sales.types'

interface SaleFiltersProps {
  filters: SaleFiltersType
  onFiltersChange: (filters: Partial<SaleFiltersType>) => void
}

const SaleFilters: React.FC<SaleFiltersProps> = ({ filters, onFiltersChange }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (field: keyof SaleFiltersType, value: any) => {
    onFiltersChange({ [field]: value })
  }

  const resetFilters = () => {
    onFiltersChange({
      searchTerm: '',
      selectedCustomerType: 'all',
      selectedBillType: 'all',
      selectedPaymentStatus: 'all',
      selectedPaymentMethod: 'all',
      dateFrom: '',
      dateTo: '',
      sortBy: 'saleDate',
      sortOrder: 'desc'
    })
  }

  const hasActiveFilters = 
    filters.searchTerm ||
    filters.selectedCustomerType !== 'all' ||
    filters.selectedBillType !== 'all' ||
    filters.selectedPaymentStatus !== 'all' ||
    filters.selectedPaymentMethod !== 'all' ||
    filters.dateFrom ||
    filters.dateTo

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="text-lg font-medium text-gray-900">Filters</h3>
          {hasActiveFilters && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
            >
              <X className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
          >
            {isExpanded ? 'Show Less' : 'Show More'}
          </button>
        </div>
      </div>

      {/* Basic Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Invoice, customer, product..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Customer Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Customer Type</label>
          <select
            value={filters.selectedCustomerType}
            onChange={(e) => handleFilterChange('selectedCustomerType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            {CUSTOMER_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Bill Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Bill Type</label>
          <select
            value={filters.selectedBillType}
            onChange={(e) => handleFilterChange('selectedBillType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Bills</option>
            {BILL_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Payment Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
          <select
            value={filters.selectedPaymentStatus}
            onChange={(e) => handleFilterChange('selectedPaymentStatus', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            {PAYMENT_STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="border-t border-gray-200 pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
              <select
                value={filters.selectedPaymentMethod}
                onChange={(e) => handleFilterChange('selectedPaymentMethod', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Methods</option>
                {PAYMENT_METHODS.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date From</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Date To */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date To</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Sorting */}
          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-sm font-medium text-gray-700 mb-4">Sorting</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value as SortField)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {SORT_FIELDS.map(field => (
                    <option key={field} value={field}>
                      {field === 'saleDate' ? 'Sale Date' : 
                       field === 'customerName' ? 'Customer Name' :
                       field === 'grandTotal' ? 'Total Amount' :
                       field === 'paymentStatus' ? 'Payment Status' : field}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>
                <div className="flex space-x-2">
                  {SORT_ORDERS.map(order => (
                    <button
                      key={order}
                      onClick={() => handleFilterChange('sortOrder', order)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                        filters.sortOrder === order
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {order === 'asc' ? (
                        <SortAsc className="w-4 h-4" />
                      ) : (
                        <SortDesc className="w-4 h-4" />
                      )}
                      <span className="capitalize">{order}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SaleFilters
