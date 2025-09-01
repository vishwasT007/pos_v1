import React from 'react'
import { Eye, Edit, Trash2, User, CreditCard } from 'lucide-react'
import { Sale } from '../types/sales.types'
import { formatCurrency, formatDate, getPaymentStatusColor, getBillTypeColor, getCustomerTypeColor } from '../utils/salesHelpers'

interface SaleCardProps {
  sale: Sale
  onView: (sale: Sale) => void
  onEdit: (sale: Sale) => void
  onDelete: (saleId: string) => void
}

const SaleCard: React.FC<SaleCardProps> = ({ sale, onView, onEdit, onDelete }) => {
  const paymentStatusColor = getPaymentStatusColor(sale.paymentStatus)
  const billTypeColor = getBillTypeColor(sale.billType)
  const customerTypeColor = getCustomerTypeColor(sale.customerType)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {sale.invoiceNumber}
            </h3>
            <p className="text-sm text-gray-600">{formatDate(sale.saleDate)}</p>
          </div>
          <div className="flex space-x-2">
            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${billTypeColor.bgColor} ${billTypeColor.color}`}>
              {sale.billType}
            </span>
            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${paymentStatusColor.bgColor} ${paymentStatusColor.color}`}>
              {sale.paymentStatus}
            </span>
          </div>
        </div>

        {/* Customer Info */}
        <div className="flex items-center mb-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-900">{sale.customerName}</p>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{sale.customerPhone}</span>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${customerTypeColor.bgColor} ${customerTypeColor.color}`}>
                {sale.customerType}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-600">
            <CreditCard className="w-4 h-4 mr-1" />
            {sale.paymentMethod}
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">{formatCurrency(sale.grandTotal)}</p>
            {sale.dueAmount > 0 && (
              <p className="text-sm text-red-600">Due: {formatCurrency(sale.dueAmount)}</p>
            )}
          </div>
        </div>
      </div>

      {/* Items Summary */}
      <div className="p-6">
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Items ({sale.items.length})</h4>
          <div className="space-y-2">
            {sale.items.slice(0, 3).map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.productName}</p>
                  <p className="text-gray-500 text-xs">
                    {item.quantity} {item.unit} × {formatCurrency(item.sellingPrice)}
                  </p>
                </div>
                <div className="text-right ml-2">
                  <p className="font-medium text-gray-900">{formatCurrency(item.totalAmount)}</p>
                  {item.discount > 0 && (
                    <p className="text-green-600 text-xs">-{item.discount}%</p>
                  )}
                </div>
              </div>
            ))}
            {sale.items.length > 3 && (
              <p className="text-sm text-gray-500 text-center py-2">
                +{sale.items.length - 3} more items
              </p>
            )}
          </div>
        </div>

        {/* Totals */}
        <div className="border-t border-gray-200 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span className="text-gray-900">{formatCurrency(sale.subtotal)}</span>
          </div>
          {sale.totalDiscount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Discount:</span>
              <span className="text-green-600">-{formatCurrency(sale.totalDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">GST:</span>
            <span className="text-gray-900">{formatCurrency(sale.totalGST)}</span>
          </div>
          <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-2">
            <span className="text-gray-900">Total:</span>
            <span className="text-gray-900">{formatCurrency(sale.grandTotal)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2 mt-6">
          <button
            onClick={() => onView(sale)}
            className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Eye className="w-4 h-4 mr-2" />
            View
          </button>
          <button
            onClick={() => onEdit(sale)}
            className="flex-1 flex items-center justify-center px-3 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 transition-colors"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </button>
          <button
            onClick={() => onDelete(sale.id)}
            className="flex-1 flex items-center justify-center px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default SaleCard
