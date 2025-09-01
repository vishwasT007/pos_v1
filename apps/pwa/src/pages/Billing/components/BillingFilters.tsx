import { BillingFilters as BillingFiltersType, BILL_TYPES, PAYMENT_STATUSES, SORT_FIELDS, SORT_ORDERS } from '../types/billing.types'
import { Search, X } from 'lucide-react'

interface BillingFiltersProps {
  filters: BillingFiltersType
  customers: Array<{ id: string; name: string }>
  onUpdateFilters: (filters: Partial<BillingFiltersType>) => void
  onResetFilters: () => void
}

const BillingFilters: React.FC<BillingFiltersProps> = ({
  filters,
  customers,
  onUpdateFilters,
  onResetFilters
}) => {
  const hasActiveFilters = 
    filters.search ||
    filters.customerId ||
    filters.billType ||
    filters.paymentStatus ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.minAmount ||
    filters.maxAmount

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="flex-1 min-w-64">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices, customers..."
              value={filters.search}
              onChange={(e) => onUpdateFilters({ search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Customer Filter */}
        <div className="min-w-48">
          <select
            value={filters.customerId || ''}
            onChange={(e) => onUpdateFilters({ customerId: e.target.value || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">All Customers</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>

        {/* Bill Type Filter */}
        <div className="min-w-32">
          <select
            value={filters.billType || ''}
            onChange={(e) => onUpdateFilters({ billType: e.target.value as any || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            {BILL_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Status Filter */}
        <div className="min-w-32">
          <select
            value={filters.paymentStatus || ''}
            onChange={(e) => onUpdateFilters({ paymentStatus: e.target.value as any || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="flex gap-2 min-w-64">
          <input
            type="date"
            value={filters.dateFrom || ''}
            onChange={(e) => onUpdateFilters({ dateFrom: e.target.value || undefined })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="From Date"
          />
          <input
            type="date"
            value={filters.dateTo || ''}
            onChange={(e) => onUpdateFilters({ dateTo: e.target.value || undefined })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="To Date"
          />
        </div>

        {/* Amount Range */}
        <div className="flex gap-2 min-w-48">
          <input
            type="number"
            placeholder="Min Amount"
            value={filters.minAmount || ''}
            onChange={(e) => onUpdateFilters({ minAmount: e.target.value ? Number(e.target.value) : undefined })}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Max Amount"
            value={filters.maxAmount || ''}
            onChange={(e) => onUpdateFilters({ maxAmount: e.target.value ? Number(e.target.value) : undefined })}
            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {/* Sort */}
        <div className="flex gap-2 min-w-48">
          <select
            value={filters.sortBy}
            onChange={(e) => onUpdateFilters({ sortBy: e.target.value as any })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {SORT_FIELDS.map((field) => (
              <option key={field} value={field}>
                {field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1')}
              </option>
            ))}
          </select>
          <select
            value={filters.sortOrder}
            onChange={(e) => onUpdateFilters({ sortOrder: e.target.value as any })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {SORT_ORDERS.map((order) => (
              <option key={order} value={order}>
                {order === 'asc' ? '↑' : '↓'}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Reset
          </button>
        )}
      </div>
    </div>
  )
}

export default BillingFilters
