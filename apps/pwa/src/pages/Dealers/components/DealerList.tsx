import React from 'react'
import { Eye, Edit, Trash2, Building2, Phone, Mail, MapPin, Calendar } from 'lucide-react'
import { Dealer } from '../types/dealer.types'
import { formatCurrency, formatDate } from '../utils/dealerHelpers'

interface DealerListProps {
  dealers: Dealer[]
  onView: (dealer: Dealer) => void
  onEdit: (dealer: Dealer) => void
  onDelete: (dealerId: string) => void
}

const DealerList: React.FC<DealerListProps> = ({ dealers, onView, onEdit, onDelete }) => {
  const handleDelete = (e: React.MouseEvent, dealerId: string, dealerName: string) => {
    e.stopPropagation()
    if (confirm(`Are you sure you want to delete ${dealerName}? This action cannot be undone.`)) {
      onDelete(dealerId)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dealer Info
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Financial
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Business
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
            {dealers.map((dealer) => (
              <tr key={dealer.id} className="hover:bg-gray-50">
                {/* Dealer Info */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-orange-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{dealer.name}</div>
                      <div className="text-sm text-gray-500">{dealer.companyName}</div>
                      <div className="flex items-center gap-2 mt-1">
                        {dealer.contactPerson && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {dealer.contactPerson}
                          </span>
                        )}
                        {dealer.gstin && (
                          <span className="text-xs text-gray-500">GST: {dealer.gstin}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Contact */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 space-y-1">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{dealer.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span className="truncate max-w-[200px]">{dealer.email}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3 h-3 text-gray-400 mt-0.5" />
                      <span className="text-xs text-gray-500">
                        {dealer.city}, {dealer.state}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Financial */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Credit Limit:</span>
                      <span className="font-medium text-gray-900">{formatCurrency(dealer.creditLimit)}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Terms: {dealer.paymentTerms === 0 ? 'Cash' : `Net ${dealer.paymentTerms}`}
                    </div>
                  </div>
                </td>

                {/* Business */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm space-y-1">
                    <div className="text-xs text-gray-500">
                      <Calendar className="w-3 h-3 inline mr-1" />
                      <span>Created: {formatDate(dealer.createdAt)}</span>
                    </div>
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="space-y-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${dealer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {dealer.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onView(dealer)}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(dealer)}
                      className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                      title="Edit Dealer"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, dealer.id, dealer.name)}
                      className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                      title="Delete Dealer"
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

export default DealerList
