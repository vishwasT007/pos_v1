import React, { useState } from 'react'
import { Search, Filter, X, SortAsc, SortDesc } from 'lucide-react'
import { DealerFilters as DealerFiltersType, SortField, INDIAN_STATES } from '../types/dealer.types'

interface DealerFiltersProps {
  filters: DealerFiltersType
  onFiltersChange: (filters: Partial<DealerFiltersType>) => void
}

const DealerFilters: React.FC<DealerFiltersProps> = ({ filters, onFiltersChange }) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleFilterChange = (field: keyof DealerFiltersType, value: any) => {
    onFiltersChange({ [field]: value })
  }

  const resetFilters = () => {
    onFiltersChange({
      search: '',
      state: undefined,
      sortBy: 'name',
      sortOrder: 'asc'
    })
  }

  const hasActiveFilters = 
    filters.search ||
    filters.state !== undefined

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
              placeholder="Name, company, GST..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>





        {/* State */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
          <select
            value={filters.state || 'all'}
            onChange={(e) => handleFilterChange('state', e.target.value === 'all' ? undefined : e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All States</option>
            {INDIAN_STATES.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="border-t border-gray-200 pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value as SortField)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="name">Name</option>
                <option value="companyName">Company Name</option>
                <option value="outstandingAmount">Outstanding Amount</option>
                <option value="advanceAmount">Advance Amount</option>
                <option value="createdAt">Created Date</option>
              </select>
            </div>
          </div>

          {/* Sort Order */}
          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-sm font-medium text-gray-700 mb-4">Sort Order</h4>
            <div className="flex space-x-2">
              <button
                onClick={() => handleFilterChange('sortOrder', 'asc')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                  filters.sortOrder === 'asc'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <SortAsc className="w-4 h-4" />
                <span>Ascending</span>
              </button>
              <button
                onClick={() => handleFilterChange('sortOrder', 'desc')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                  filters.sortOrder === 'desc'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <SortDesc className="w-4 h-4" />
                <span>Descending</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DealerFilters
