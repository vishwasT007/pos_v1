import React, { useMemo, useCallback } from 'react'
import { Invoice, BillingItem } from '../types/billing.types'
import { formatCurrency, formatDate, getPaymentStatusColor, getBillTypeColor } from '../utils/billingHelpers'
import { Eye, Edit, Trash2, Phone, MapPin, FileText, AlertCircle } from 'lucide-react'

interface BillingCardProps {
  invoice: Invoice
  onView: (invoice: Invoice) => void
  onEdit: (invoice: Invoice) => void
  onDelete: (invoiceId: string) => void
  isLoading?: boolean
  onRecordPayment?: (invoice: Invoice) => void
}

const BillingCard: React.FC<BillingCardProps> = ({
  invoice,
  onView,
  onEdit,
  onDelete,
  isLoading = false,
  onRecordPayment
}) => {
  // Memoize expensive calculations
  const isOverdue = useMemo(() => {
    if (invoice.paymentStatus === 'paid') return false
    return new Date(invoice.dueDate) < new Date()
  }, [invoice.paymentStatus, invoice.dueDate])

  const overdueDays = useMemo(() => {
    if (!isOverdue) return 0
    const dueDate = new Date(invoice.dueDate)
    const today = new Date()
    const diffTime = today.getTime() - dueDate.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }, [isOverdue, invoice.dueDate])

  // Memoize callback functions to prevent unnecessary re-renders
  const handleView = useCallback(() => {
    onView(invoice)
  }, [onView, invoice])

  const handleEdit = useCallback(() => {
    onEdit(invoice)
  }, [onEdit, invoice])

  const handleDelete = useCallback(() => {
    if (window.confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}?`)) {
      onDelete(invoice.id)
    }
  }, [onDelete, invoice.id, invoice.invoiceNumber])

  // Memoize items display logic
  const displayItems = useMemo(() => {
    const items = invoice.items || []
    return {
      visibleItems: items.slice(0, 2),
      hasMoreItems: items.length > 2,
      totalItems: items.length,
      remainingCount: items.length - 2
    }
  }, [invoice.items])

  // Early return for loading state
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse">
        <div className="h-6 bg-gray-200 rounded mb-3"></div>
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 rounded mb-3"></div>
        <div className="h-4 bg-gray-200 rounded mb-3"></div>
        <div className="h-4 bg-gray-200 rounded mb-3"></div>
        <div className="h-8 bg-gray-200 rounded"></div>
      </div>
    )
  }

  return (
    <div 
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all duration-200 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500"
      role="article"
      aria-labelledby={`invoice-${invoice.id}-title`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 
            id={`invoice-${invoice.id}-title`}
            className="text-lg font-semibold text-gray-900 mb-1 truncate"
            title={invoice.invoiceNumber}
          >
            {invoice.invoiceNumber}
          </h3>
          <p className="text-sm text-gray-600 truncate" title={invoice.customerName}>
            {invoice.customerName}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span 
            className={`px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(invoice.paymentStatus)}`}
            role="status"
            aria-label={`Payment status: ${invoice.paymentStatus}`}
          >
            {invoice.paymentStatus.charAt(0).toUpperCase() + invoice.paymentStatus.slice(1)}
          </span>
          <span 
            className={`px-2 py-1 text-xs font-medium rounded-full ${getBillTypeColor(invoice.billType)}`}
            role="status"
            aria-label={`Bill type: ${invoice.billType}`}
          >
            {invoice.billType.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Overdue Warning */}
      {isOverdue && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-red-50 border border-red-200 rounded-md">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <span className="text-sm text-red-700 font-medium">
            {overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`}
          </span>
        </div>
      )}

      {/* Customer Info */}
      <div className="space-y-2 mb-3">
        {invoice.customerPhone && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span className="truncate" title={invoice.customerPhone}>
              {invoice.customerPhone}
            </span>
          </div>
        )}
        {invoice.customerAddress && (
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
            <span className="line-clamp-2" title={invoice.customerAddress}>
              {invoice.customerAddress}
            </span>
          </div>
        )}
        {invoice.customerGstin && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileText className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span className="truncate" title={`GSTIN: ${invoice.customerGstin}`}>
              GSTIN: {invoice.customerGstin}
            </span>
          </div>
        )}
      </div>

      {/* Invoice Details */}
      <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
        <div>
          <p className="text-gray-500">Invoice Date</p>
          <p className="font-medium text-gray-900">
            {formatDate(invoice.invoiceDate)}
          </p>
        </div>
        <div>
          <p className="text-gray-500">Due Date</p>
          <p className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
            {formatDate(invoice.dueDate)}
            {isOverdue && (
              <span className="ml-1 text-xs text-red-500" aria-label="Overdue">
                (Overdue)
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Items Summary */}
      <div className="mb-3">
        <p className="text-sm text-gray-500 mb-1">
          Items ({displayItems.totalItems})
        </p>
        <div className="space-y-1">
          {displayItems.visibleItems.map((item: BillingItem, index: number) => (
            <div key={`${item.id}-${index}`} className="flex justify-between text-sm">
              <span className="text-gray-700 truncate flex-1 mr-2" title={item.productName}>
                {item.productName}
              </span>
              <span className="text-gray-600 flex-shrink-0">
                {item.quantity} {item.unit}
              </span>
            </div>
          ))}
          {displayItems.hasMoreItems && (
            <p className="text-xs text-gray-500">
              +{displayItems.remainingCount} more items
            </p>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="border-t border-gray-200 pt-3 mb-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Total Amount</span>
          <span className="text-lg font-bold text-gray-900">
            {formatCurrency(invoice.grandTotal)}
          </span>
        </div>
        {invoice.totalDiscount > 0 && (
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>Discount</span>
            <span>-{formatCurrency(invoice.totalDiscount)}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleView}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 focus:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          aria-label={`View invoice ${invoice.invoiceNumber}`}
          disabled={isLoading}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          View
        </button>
        {invoice.paymentStatus !== 'paid' && (
          <button
            onClick={() => onRecordPayment && onRecordPayment(invoice)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-100 hover:bg-green-200 focus:bg-green-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            aria-label={`Record payment for ${invoice.invoiceNumber}`}
            disabled={isLoading}
          >
            Pay
          </button>
        )}
        <button
          onClick={handleEdit}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 focus:bg-blue-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label={`Edit invoice ${invoice.invoiceNumber}`}
          disabled={isLoading}
        >
          <Edit className="h-4 w-4" aria-hidden="true" />
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 focus:bg-red-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          aria-label={`Delete invoice ${invoice.invoiceNumber}`}
          disabled={isLoading}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  )
}

export default React.memo(BillingCard)
