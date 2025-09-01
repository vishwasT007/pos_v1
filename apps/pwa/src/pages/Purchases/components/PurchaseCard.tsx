import React from 'react'
import { Eye, Edit, Trash2, Calendar, Truck, Building2 } from 'lucide-react'
import { Purchase } from '../types/purchase.types'
import { formatCurrency, formatDate, getStatusColor } from '../utils/purchaseHelpers'

interface PurchaseCardProps {
  purchase: Purchase
  onView: (purchase: Purchase) => void
  onEdit: (purchase: Purchase) => void
  onDelete: (purchaseId: string) => void
}

const PurchaseCard: React.FC<PurchaseCardProps> = ({ purchase, onView, onEdit, onDelete }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(`Are you sure you want to delete ${purchase.purchaseNumber}? This action cannot be undone.`)) {
      onDelete(purchase.id)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{purchase.purchaseNumber}</h3>
            <p className="text-sm text-gray-600">{purchase.dealerName}</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onView(purchase)}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEdit(purchase)}
              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Edit Purchase"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Purchase"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex items-center gap-2 mb-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(purchase.status).bgColor} ${getStatusColor(purchase.status).color}`}>
            {purchase.status}
          </span>
        </div>

        {/* Dates */}
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Order: {formatDate(purchase.purchaseDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4" />
            <span>Expected: {formatDate(purchase.expectedDeliveryDate)}</span>
          </div>
        </div>
      </div>

      {/* Dealer Information */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3 mb-3">
          <Building2 className="w-5 h-5 text-gray-400" />
          <h4 className="font-medium text-gray-900">Dealer Details</h4>
        </div>
        <div className="space-y-2">
          <p className="font-medium text-gray-900">{purchase.dealerName}</p>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span>ID: {purchase.dealerId}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span>GSTIN: {purchase.dealerGstin}</span>
          </div>
        </div>
      </div>

      {/* Items Summary */}
      <div className="p-6 border-b border-gray-200">
        <h4 className="font-medium text-gray-900 mb-3">Items ({purchase.items.length})</h4>
        <div className="space-y-2">
          {purchase.items.slice(0, 3).map((item, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{item.productName}</p>
                <p className="text-gray-600 text-xs">
                  {item.quantity} × {formatCurrency(item.costPrice)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(item.totalPrice)}</p>
              </div>
            </div>
          ))}
          {purchase.items.length > 3 && (
            <p className="text-sm text-gray-500 text-center pt-2">
              +{purchase.items.length - 3} more items
            </p>
          )}
        </div>
      </div>

      {/* Financial Summary */}
      <div className="p-6 border-b border-gray-200">
        <h4 className="font-medium text-gray-900 mb-3">Financial Summary</h4>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium text-gray-900">{formatCurrency(purchase.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">GST:</span>
            <span className="font-medium text-gray-900">{formatCurrency(purchase.gstAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Transportation:</span>
            <span className="font-medium text-gray-900">{formatCurrency(purchase.transportationCost)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-900">Total:</span>
              <span className="font-semibold text-gray-900">{formatCurrency(purchase.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Status */}
      <div className="p-6">
        <h4 className="font-medium text-gray-900 mb-3">Payment Status</h4>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Paid:</span>
            <span className="font-medium text-gray-900">{formatCurrency(purchase.totalPaid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Outstanding:</span>
            <span className={`font-semibold ${purchase.outstandingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {formatCurrency(purchase.outstandingAmount)}
            </span>
          </div>
          {purchase.advanceAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Advance:</span>
              <span className="font-medium text-green-600">{formatCurrency(purchase.advanceAmount)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PurchaseCard
