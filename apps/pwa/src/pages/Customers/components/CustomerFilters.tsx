import React from 'react'
import { Search, Filter, X } from 'lucide-react'
import { CustomerFilters as CustomerFiltersType } from '../types/customer.types'
import { CUSTOMER_TYPES, MAHARASHTRA_DISTRICTS, MAHARASHTRA_STATES } from '../types/customer.types'

interface CustomerFiltersProps {
  filters: CustomerFiltersType
  onFiltersChange: (filters: CustomerFiltersType) => void
  onReset: () => void
}

const CustomerFilters: React.FC<CustomerFiltersProps> = ({ filters, onFiltersChange, onReset }) => {
  const handleFilterChange = (key: keyof CustomerFiltersType, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value
    })
  }

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== '' && value !== 'all' && value !== false
  )

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Reset All
            </button>
          )}
        </div>
      </div>

      {/* Search and Basic Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, village, or email..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Customer Type Filter */}
        <div>
          <select
            value={filters.selectedType}
            onChange={(e) => handleFilterChange('selectedType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            {CUSTOMER_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* District Filter */}
        <div>
          <select
            value={filters.selectedDistrict}
            onChange={(e) => handleFilterChange('selectedDistrict', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Districts</option>
            {MAHARASHTRA_DISTRICTS.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Additional Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* State Filter */}
        <div>
          <select
            value={filters.selectedState}
            onChange={(e) => handleFilterChange('selectedState', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All States</option>
            {MAHARASHTRA_STATES.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>

        {/* Outstanding Filter */}
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.hasOutstanding}
              onChange={(e) => handleFilterChange('hasOutstanding', e.target.checked)}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <span className="text-sm text-gray-700">Has Outstanding</span>
          </label>
        </div>

        {/* Active Status Filter */}
        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.isActive}
              onChange={(e) => handleFilterChange('isActive', e.target.checked)}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <span className="text-sm text-gray-700">Active Only</span>
          </label>
        </div>

        {/* Filter Status Indicator */}
        <div className="flex items-center justify-end">
          {hasActiveFilters && (
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              <Filter className="w-4 h-4" />
              Filters Active
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CustomerFilters
