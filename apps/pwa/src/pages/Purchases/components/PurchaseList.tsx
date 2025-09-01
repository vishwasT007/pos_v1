import React from 'react'
import { Eye, Edit, Trash2, Calendar, Truck, Building2 } from 'lucide-react'
import { Purchase } from '../types/purchase.types'
import { formatCurrency, formatDate, getStatusColor } from '../utils/purchaseHelpers'

interface PurchaseListProps {
  purchases: Purchase[]
  onView: (purchase: Purchase) => void
  onEdit: (purchase: Purchase) => void
  onDelete: (purchaseId: string) => void
}

const PurchaseList: React.FC<PurchaseListProps> = ({ purchases, onView, onEdit, onDelete }) => {
  const handleDelete = (e: React.MouseEvent, purchaseId: string, purchaseNumber: string) => {
    e.stopPropagation()
    if (confirm(`Are you sure you want to delete ${purchaseNumber}? This action cannot be undone.`)) {
      onDelete(purchaseId)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Purchase Info
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dealer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Items & Dates
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Financial
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="hover:bg-gray-50">
                {/* Purchase Info */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <Truck className="h-5 w-5 text-indigo-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{purchase.purchaseNumber}</div>
                      <div className="text-sm text-gray-500">{purchase.dealerName}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">GST: {purchase.dealerGstin}</span>
                      </div>
                    </div>
                  </div>
                </td>

                {/* Dealer */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 space-y-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3 h-3 text-gray-400" />
                      <span className="font-medium">{purchase.dealerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">ID: {purchase.dealerId}</span>
                    </div>
                  </div>
                </td>

                {/* Items & Dates */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Items:</span>
                      <span className="font-medium text-gray-900">{purchase.items.length}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        Order: {formatDate(purchase.purchaseDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        Expected: {formatDate(purchase.expectedDeliveryDate)}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Financial */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Total:</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(purchase.totalAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Paid:</span>
                      <span className="font-medium text-gray-900">{formatCurrency(purchase.totalPaid)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Outstanding:</span>
                      <span className={`font-semibold ${purchase.outstandingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(purchase.outstandingAmount)}
                      </span>
                    </div>
                    {purchase.advanceAmount > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-500">Advance:</span>
                        <span className="font-medium text-green-600">{formatCurrency(purchase.advanceAmount)}</span>
                      </div>
                    )}
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(purchase.status).bgColor} ${getStatusColor(purchase.status).color}`}>
                      {purchase.status}
                    </span>
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onView(purchase)}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(purchase)}
                      className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                      title="Edit Purchase"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, purchase.id, purchase.purchaseNumber)}
                      className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                      title="Delete Purchase"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PurchaseList
