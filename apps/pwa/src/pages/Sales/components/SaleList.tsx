import React from 'react'
import { Edit, Trash2, Eye, Receipt, User, CreditCard } from 'lucide-react'
import { Sale } from '../types/sales.types'
import { formatCurrency, formatDate, getPaymentStatusColor, getBillTypeColor, getCustomerTypeColor } from '../utils/salesHelpers'

interface SaleListProps {
  sales: Sale[]
  onView: (sale: Sale) => void
  onEdit: (sale: Sale) => void
  onDelete: (saleId: string) => void
}

const SaleList: React.FC<SaleListProps> = ({ 
  sales, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Invoice
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Items
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Payment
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
            {sales.map((sale) => {
              const paymentStatusColor = getPaymentStatusColor(sale.paymentStatus)
              const billTypeColor = getBillTypeColor(sale.billType)
              const customerTypeColor = getCustomerTypeColor(sale.customerType)
              
              return (
                <tr key={sale.id} className="hover:bg-gray-50">
                  {/* Invoice */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Receipt className="h-6 w-6 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{sale.invoiceNumber}</div>
                        <div className="text-sm text-gray-500">{sale.billType}</div>
                      </div>
                    </div>
                  </td>

                  {/* Customer */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                          <User className="h-4 w-4 text-green-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{sale.customerName}</div>
                        <div className="text-sm text-gray-500">{sale.customerPhone}</div>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${customerTypeColor.bgColor} ${customerTypeColor.color}`}>
                          {sale.customerType}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatDate(sale.saleDate)}</div>
                    <div className="text-sm text-gray-500">
                      {sale.dueDate && `Due: ${formatDate(sale.dueDate)}`}
                    </div>
                  </td>

                  {/* Items */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{sale.items.length} items</div>
                    <div className="text-sm text-gray-500">
                      {sale.items.reduce((sum, item) => sum + item.quantity, 0)} units
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(sale.grandTotal)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {sale.totalDiscount > 0 && `-${formatCurrency(sale.totalDiscount)}`}
                    </div>
                    {sale.dueAmount > 0 && (
                      <div className="text-sm text-red-600">
                        Due: {formatCurrency(sale.dueAmount)}
                      </div>
                    )}
                  </td>

                  {/* Payment */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{sale.paymentMethod}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {sale.paymentStatus === 'Completed' ? 'Paid' : 'Pending'}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${paymentStatusColor.bgColor} ${paymentStatusColor.color}`}>
                        {sale.paymentStatus}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${billTypeColor.bgColor} ${billTypeColor.color}`}>
                        {sale.billType}
                      </span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onView(sale)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(sale)}
                        className="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                        title="Edit Sale"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(sale.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                        title="Delete Sale"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default SaleList
