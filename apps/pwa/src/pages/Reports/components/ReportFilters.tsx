import React, { useState } from 'react'
import { Calendar, Filter, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import { ReportFilters as ReportFiltersType, DATE_RANGE_OPTIONS } from '../types/reports.types'
import { getDateRangeFromOption } from '../utils/reportsHelpers'

interface ReportFiltersProps {
  filters: ReportFiltersType
  onUpdateFilters: (filters: Partial<ReportFiltersType>) => void
  onResetFilters: () => void
  onApplyFilters: () => void
  isLoading: boolean
}

const ReportFilters: React.FC<ReportFiltersProps> = ({
  filters,
  onUpdateFilters,
  onResetFilters,
  onApplyFilters,
  isLoading
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [localFilters, setLocalFilters] = useState<ReportFiltersType>(filters)

  const handleDateRangeChange = (option: string) => {
    if (option === 'custom') {
      // Keep current custom dates
      return
    }
    
    const dateRange = getDateRangeFromOption(option)
    const newFilters = { ...localFilters, dateRange }
    setLocalFilters(newFilters)
    onUpdateFilters({ dateRange })
  }

  const handleCustomDateChange = (field: 'startDate' | 'endDate', value: string) => {
    const newDateRange = { ...localFilters.dateRange, [field]: value }
    const newFilters = { ...localFilters, dateRange: newDateRange }
    setLocalFilters(newFilters)
  }

  const handleInputChange = (field: keyof ReportFiltersType, value: any) => {
    const newFilters = { ...localFilters, [field]: value }
    setLocalFilters(newFilters)
  }

  const handleApply = () => {
    onUpdateFilters(localFilters)
    onApplyFilters()
  }

  const handleReset = () => {
    setLocalFilters(filters)
    onResetFilters()
  }

  const getCurrentDateRangeLabel = () => {
    const option = DATE_RANGE_OPTIONS.find(opt => {
      if (opt.value === 'custom') return false
      const range = getDateRangeFromOption(opt.value)
      return range.startDate === filters.dateRange.startDate && range.endDate === filters.dateRange.endDate
    })
    return option ? option.label : 'Custom Range'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-medium text-gray-900">Report Filters</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            {isExpanded ? (
              <>
                <span>Less Options</span>
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>More Options</span>
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Basic Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date Range
          </label>
          <select
            value={getCurrentDateRangeLabel() === 'Custom Range' ? 'custom' : 'thisMonth'}
            onChange={(e) => handleDateRangeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {DATE_RANGE_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={localFilters.dateRange.startDate}
              onChange={(e) => handleCustomDateChange('startDate', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={localFilters.dateRange.endDate}
              onChange={(e) => handleCustomDateChange('endDate', e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={localFilters.category || ''}
            onChange={(e) => handleInputChange('category', e.target.value || undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            <option value="fertilizers">Fertilizers</option>
            <option value="seeds">Seeds</option>
            <option value="pesticides">Pesticides</option>
            <option value="micronutrients">Micronutrients</option>
            <option value="tools">Tools & Equipment</option>
            <option value="irrigation">Irrigation</option>
            <option value="others">Others</option>
          </select>
        </div>
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="border-t border-gray-200 pt-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Subcategory */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory
              </label>
              <select
                value={localFilters.subcategory || ''}
                onChange={(e) => handleInputChange('subcategory', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Subcategories</option>
                <option value="organic">Organic</option>
                <option value="chemical">Chemical</option>
                <option value="hybrid">Hybrid</option>
                <option value="conventional">Conventional</option>
              </select>
            </div>

            {/* Dealer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dealer
              </label>
              <select
                value={localFilters.dealerId || ''}
                onChange={(e) => handleInputChange('dealerId', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Dealers</option>
                <option value="dealer-1">Kumar Agro Solutions</option>
                <option value="dealer-2">Sharma Seeds & Fertilizers</option>
                <option value="dealer-3">Patel Pesticides Ltd</option>
              </select>
            </div>

            {/* Customer */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer
              </label>
              <select
                value={localFilters.customerId || ''}
                onChange={(e) => handleInputChange('customerId', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Customers</option>
                <option value="cust-1">Rajesh Kumar</option>
                <option value="cust-2">Priya Sharma</option>
                <option value="cust-3">Amit Patel</option>
              </select>
            </div>

            {/* Payment Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Status
              </label>
              <select
                value={localFilters.paymentStatus || ''}
                onChange={(e) => handleInputChange('paymentStatus', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="partial">Partial</option>
              </select>
            </div>

            {/* Min Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={localFilters.minAmount || ''}
                onChange={(e) => handleInputChange('minAmount', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            {/* Max Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={localFilters.maxAmount || ''}
                onChange={(e) => handleInputChange('maxAmount', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="1000000"
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleApply}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Applying...
              </>
            ) : (
              <>
                <Filter className="w-4 h-4" />
                Apply Filters
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ReportFilters
