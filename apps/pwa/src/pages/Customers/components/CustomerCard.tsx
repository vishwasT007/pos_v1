import React from 'react'
import { 
  Eye, 
  Edit, 
  Trash2, 
  User, 
  Phone, 
  MapPin, 
  Mail
} from 'lucide-react'
import { Customer } from '../types/customer.types'
import { 
  formatCurrency, 
  formatDate, 
  getCustomerTypeColor, 
  getOutstandingStatusColor,
  getOutstandingStatusText
} from '../utils/customerHelpers'

interface CustomerCardProps {
  customer: Customer
  onView: (customer: Customer) => void
  onEdit: (customer: Customer) => void
  onDelete: (customerId: string) => void
}

const CustomerCard: React.FC<CustomerCardProps> = ({ 
  customer, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Customer Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">
              {customer.name}
            </h3>
            <div className="flex items-center gap-2 mb-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">{customer.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCustomerTypeColor(customer.customerType)}`}>
                {customer.customerType}
              </span>
              {!customer.isActive && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  Inactive
                </span>
              )}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-blue-100">
            <User className="w-4 h-4 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Customer Details */}
      <div className="p-4 space-y-3">
        {/* Contact Info */}
        <div className="space-y-2 text-sm">
          {customer.email && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 truncate">{customer.email}</span>
            </div>
          )}
          
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
            <div>
              <p className="text-gray-900">{customer.village}, {customer.district}</p>
              <p className="text-gray-500 text-xs">{customer.state} - {customer.pincode}</p>
            </div>
          </div>
          
          {customer.gstNumber && (
            <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
              GST: {customer.gstNumber}
            </div>
          )}
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-2 gap-4 text-sm pt-2 border-t border-gray-100">
          <div>
            <span className="text-gray-500">Purchases:</span>
            <p className="font-medium text-blue-600">{customer.totalPurchases}</p>
          </div>
          <div>
            <span className="text-gray-500">Total:</span>
            <p className="font-medium text-green-600">{formatCurrency(customer.totalAmount ?? 0)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Outstanding</p>
            <p className={`font-medium ${getOutstandingStatusColor(customer.outstandingAmount ?? 0)}`}>
              {formatCurrency(customer.outstandingAmount ?? 0)}
            </p>
            <p className="text-xs text-gray-500">
              {getOutstandingStatusText(customer.outstandingAmount ?? 0)}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Last Visit:</span>
            <p className="font-medium text-gray-600">
              {customer.lastPurchaseDate ? formatDate(customer.lastPurchaseDate) : 'Never'}
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${customer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {customer.isActive ? 'Active' : 'Inactive'}
          </span>
          {(customer.outstandingAmount ?? 0) > 10000 && (
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">
              High outstanding amount: {formatCurrency(customer.outstandingAmount ?? 0)}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <button 
            onClick={() => onView(customer)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
          >
            <Eye className="w-4 h-4" />
            View
          </button>
          <button 
            onClick={() => onEdit(customer)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors text-sm"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button 
            onClick={() => onDelete(customer.id)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default CustomerCard
