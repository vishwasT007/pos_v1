import React from 'react'
import { X, Building2, Phone, Mail, MapPin, Calendar } from 'lucide-react'
import { Dealer } from '../types/dealer.types'
import { formatCurrency, formatDate } from '../utils/dealerHelpers'

interface DealerViewProps {
  dealer: Dealer | null
  isOpen: boolean
  onClose: () => void
  onEdit: (dealer: Dealer) => void
}

const DealerView: React.FC<DealerViewProps> = ({ dealer, isOpen, onClose, onEdit }) => {
  if (!isOpen || !dealer) return null

  const handleEdit = () => {
    onEdit(dealer)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-900">Dealer Details</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                Edit Dealer
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Dealer Name</label>
                <p className="text-gray-900 font-medium">{dealer.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Company</label>
                <p className="text-gray-900">{dealer.companyName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Contact Person</label>
                <p className="text-gray-900">{dealer.contactPerson || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${dealer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {dealer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              {dealer.gstin && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">GSTIN</label>
                  <p className="text-gray-900 font-mono">{dealer.gstin}</p>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-900">{dealer.phone}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-900">{dealer.email}</p>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-gray-900">{dealer.address}</p>
                    <p className="text-gray-900">{dealer.city}, {dealer.state} - {dealer.pincode}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Credit Limit</label>
                <p className="text-lg font-semibold text-gray-900">{formatCurrency(dealer.creditLimit)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Payment Terms</label>
                <p className="text-gray-900">{dealer.paymentTerms === 0 ? 'Cash' : `Net ${dealer.paymentTerms}`}</p>
              </div>
            </div>
          </div>

          {/* Business Metrics */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Business Metrics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Created Date</label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-900">{formatDate(dealer.createdAt)}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-900">{formatDate(dealer.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>




        </div>
      </div>
    </div>
  )
}

export default DealerView
