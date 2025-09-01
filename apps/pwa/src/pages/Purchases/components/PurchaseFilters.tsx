import React from 'react'
import { PurchaseFilters as PurchaseFiltersType, SortField, PURCHASE_STATUSES } from '../types/purchase.types'
import { sampleDealers } from '../../Dealers/data/sampleDealers'
import { Search, Filter, SortAsc, SortDesc } from 'lucide-react'

interface PurchaseFiltersProps {
  filters: PurchaseFiltersType
  onFilterChange: (field: keyof PurchaseFiltersType, value: any) => void
  onReset: () => void
}

const PurchaseFilters: React.FC<PurchaseFiltersProps> = ({
  filters,
  onFilterChange,
  onReset
}) => {
  const hasActiveFilters = 
    filters.search ||
    filters.status !== undefined ||
    filters.dealerId ||
    filters.dateFrom ||
    filters.dateTo

  const dealers = sampleDealers

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search purchases..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={filters.status || ''}
            onChange={(e) => onFilterChange('status', e.target.value || undefined)}
          >
            <option value="">All Statuses</option>
            {PURCHASE_STATUSES.map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Dealer Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dealer
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={filters.dealerId || ''}
            onChange={(e) => onFilterChange('dealerId', e.target.value || undefined)}
          >
            <option value="">All Dealers</option>
            {dealers.map(dealer => (
              <option key={dealer.id} value={dealer.id}>
                {dealer.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date Range
          </label>
          <div className="space-y-2">
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={filters.dateFrom || ''}
              onChange={(e) => onFilterChange('dateFrom', e.target.value || undefined)}
              placeholder="From date"
            />
            <input
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={filters.dateTo || ''}
              onChange={(e) => onFilterChange('dateTo', e.target.value || undefined)}
              placeholder="To date"
            />
          </div>
        </div>
      </div>

      {/* Sort Options */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-700">Sort Options</h4>
          <div className="flex items-center gap-4">
            {/* Sort Field */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Sort by:</label>
                          <select
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={filters.sortBy}
              onChange={(e) => onFilterChange('sortBy', e.target.value as SortField)}
            >
              {(['purchaseDate', 'dealerName', 'totalAmount', 'status', 'outstandingAmount'] as SortField[]).map(field => (
                <option key={field} value={field === 'purchaseDate' ? 'Purchase Date' :
                   field === 'dealerName' ? 'Dealer Name' :
                   field === 'totalAmount' ? 'Total Amount' :
                   field === 'status' ? 'Status' :
                   field === 'outstandingAmount' ? 'Outstanding Amount' :
                   field}>
                  {field === 'purchaseDate' ? 'Purchase Date' :
                   field === 'dealerName' ? 'Dealer Name' :
                   field === 'totalAmount' ? 'Total Amount' :
                   field === 'status' ? 'Status' :
                   field === 'outstandingAmount' ? 'Outstanding Amount' :
                   field}
                </option>
              ))}
            </select>
            </div>

            {/* Sort Order */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Order:</label>
              <button
                onClick={() => onFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1 rounded-md border border-gray-300 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                title={filters.sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
              >
                {filters.sortOrder === 'asc' ? (
                  <SortAsc className="h-4 w-4 text-gray-600" />
                ) : (
                  <SortDesc className="h-4 w-4 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: {filters.search}
                <button
                  onClick={() => onFilterChange('search', '')}
                  className="ml-1.5 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.status && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Status: {filters.status}
                <button
                  onClick={() => onFilterChange('status', undefined)}
                  className="ml-1.5 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.dealerId && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Dealer: {dealers.find(d => d.id === filters.dealerId)?.name}
                <button
                  onClick={() => onFilterChange('dealerId', undefined)}
                  className="ml-1.5 text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.dateFrom && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                From: {filters.dateFrom}
                <button
                  onClick={() => onFilterChange('dateFrom', undefined)}
                  className="ml-1.5 text-yellow-600 hover:text-yellow-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.dateTo && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                To: {filters.dateTo}
                <button
                  onClick={() => onFilterChange('dateTo', undefined)}
                  className="ml-1.5 text-yellow-600 hover:text-yellow-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default PurchaseFilters
