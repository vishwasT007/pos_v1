import React, { useState } from 'react'
import { Eye, Printer, Trash2, Edit, Undo2 } from 'lucide-react'
import { Invoice } from '../types/billing.types'
import { formatCurrency } from '../utils/billingHelpers'
import InvoicePrintTemplate from '../../../components/InvoicePrintTemplate/InvoicePrintTemplate'

interface BillingViewProps {
  invoice: Invoice | null
  isOpen: boolean
  onClose: () => void
  onEdit: (invoice: Invoice) => void
  onDelete: (id: string) => void
  createSalesReturn: (invoiceId: string, items: Array<{ invoiceItemId: string; productId: string; productName: string; batchNumber: string; unit: string; unitPrice: number; gstRate: number; quantity: number }>) => void
}

const BillingView: React.FC<BillingViewProps> = ({
  invoice,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  createSalesReturn
}) => {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  const [isSalesReturnModalOpen, setIsSalesReturnModalOpen] = useState(false)

  if (!isOpen || !invoice) return null

  const handlePrint = () => {
    setIsPrintModalOpen(true)
  }

  const handleSalesReturn = () => {
    setIsSalesReturnModalOpen(true)
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Invoice Details</h2>
              <p className="text-gray-600">Invoice #{invoice.invoiceNumber}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Printer className="w-4 h-4" />
                Print Bill
              </button>
              <button
                onClick={handleSalesReturn}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                <Undo2 className="w-4 h-4" />
                Create Sales Return
              </button>
              <button
                onClick={() => onEdit(invoice)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => onDelete(invoice.id)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>

          {/* Invoice Content */}
          <div className="p-6">
            {/* Customer and Invoice Info */}
            <div className="grid grid-cols-2 gap-8 mb-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Bill To:</h3>
                <p className="font-medium text-gray-900">{invoice.customerName}</p>
                <p className="text-gray-600">{invoice.customerPhone}</p>
                <p className="text-gray-600">{invoice.customerAddress}</p>
                {invoice.customerGstin && (
                  <p className="text-gray-600">GSTIN: {invoice.customerGstin}</p>
                )}
              </div>
              <div className="text-right">
                <div className="space-y-1">
                  <p><span className="font-medium">Invoice No:</span> {invoice.invoiceNumber}</p>
                  <p><span className="font-medium">Date:</span> {new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                  <p><span className="font-medium">Payment Method:</span> Cash</p>
                  {invoice.dueDate && (
                    <p><span className="font-medium">Due Date:</span> {new Date(invoice.dueDate).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-6">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Product</th>
                    <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">HSN</th>
                    <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Batch</th>
                    <th className="border border-gray-300 px-3 py-2 text-center text-sm font-medium">Qty</th>
                    <th className="border border-gray-300 px-3 py-2 text-center text-sm font-medium">Unit</th>
                    <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">Rate</th>
                    <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={item.id}>
                      <td className="border border-gray-300 px-3 py-2 text-sm font-medium">
                        {item.productName}
                      </td>
                      <td className="border border-gray-300 px-3 py-2 text-sm">{item.hsnCode}</td>
                      <td className="border border-gray-300 px-3 py-2 text-sm">{item.batchNumber}</td>
                      <td className="border border-gray-300 px-3 py-2 text-sm text-center">{item.quantity}</td>
                      <td className="border border-gray-300 px-3 py-2 text-sm text-center">{item.unit}</td>
                      <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.unitPrice.toFixed(2)}</td>
                      <td className="border border-gray-300 px-3 py-2 text-sm text-right font-medium">₹{(item.quantity * item.unitPrice).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-6">
              <div className="w-80 space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Subtotal:</span>
                  <span>₹{invoice.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">GST:</span>
                  <span>₹{invoice.gstAmount.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-300 pt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Grand Total:</span>
                    <span>₹{invoice.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
                {invoice.outstandingAmount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span className="font-medium">Outstanding:</span>
                    <span>₹{invoice.outstandingAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Status */}
            <div className="text-center">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                invoice.paymentStatus === 'paid' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {invoice.paymentStatus === 'paid' ? 'Paid' : 'Pending Payment'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* GST Invoice Print Template */}
      <InvoicePrintTemplate
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        invoice={{
          id: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          invoiceDate: invoice.invoiceDate,
          customerName: invoice.customerName,
          customerPhone: invoice.customerPhone || '',
          customerAddress: invoice.customerAddress || '',
          customerGstin: invoice.customerGstin,
          customerState: '', // TODO: Add customer state to Invoice type
          items: invoice.items.map(item => ({
            ...item,
            category: 'general', // Default category since BillingItem doesn't have it
            discount: 0
          })),
          subtotal: invoice.subtotal,
          gstAmount: invoice.gstAmount,
          grandTotal: invoice.grandTotal,
          paymentMethod: 'cash', // Default payment method since Invoice doesn't have it
          dueDate: invoice.dueDate
        }}
        type="sales"
      />
    </>
  )
}

export default BillingView
