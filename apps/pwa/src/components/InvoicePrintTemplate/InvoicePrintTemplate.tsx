import React from 'react'
import { Printer, Download, X } from 'lucide-react'
import { 
  getGSTSettings, 
  calculateLineItemGST, 
  getStateName, 
  requiresPoisonWarning, 
  requiresAgriculturalWarning,
  formatGSTIN
} from '../../utils/gstUtils'

interface InvoiceItem {
  id: string
  productId: string
  productName: string
  category: string
  hsnCode: string
  batchNumber: string
  quantity: number
  unit: string
  unitPrice: number
  gstRate: number
  discount: number
}

interface InvoicePrintTemplateProps {
  isOpen: boolean
  onClose: () => void
  invoice: {
    id: string
    invoiceNumber: string
    invoiceDate: string
    customerName: string
    customerPhone: string
    customerAddress: string
    customerGstin?: string
    customerState?: string
    items: InvoiceItem[]
    subtotal: number
    gstAmount: number
    grandTotal: number
    paymentMethod: string
    dueDate?: string
  } | null
  type: 'sales' | 'purchase'
}

const InvoicePrintTemplate: React.FC<InvoicePrintTemplateProps> = ({ 
  isOpen, 
  onClose, 
  invoice, 
  type 
}) => {
  if (!isOpen || !invoice) return null

  const gstSettings = getGSTSettings()
  const shopStateCode = gstSettings.stateCode
  const customerStateCode = invoice.customerState || shopStateCode

  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = () => {
    // TODO: Implement PDF export
    alert('PDF export functionality will be implemented')
  }

  const handleExportExcel = () => {
    // TODO: Implement Excel export
    alert('Excel export functionality will be implemented')
  }

  // Calculate GST breakdown for each item
  const itemsWithGST = invoice.items.map(item => {
    const gstBreakup = calculateLineItemGST(
      item.quantity,
      item.unitPrice,
      item.gstRate,
      shopStateCode,
      customerStateCode
    )
    return { ...item, gstBreakup }
  })

  // Calculate totals
  const totalCGST = itemsWithGST.reduce((sum, item) => sum + item.gstBreakup.cgstAmount, 0)
  const totalSGST = itemsWithGST.reduce((sum, item) => sum + item.gstBreakup.sgstAmount, 0)
  const totalIGST = itemsWithGST.reduce((sum, item) => sum + item.gstBreakup.igstAmount, 0)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {type === 'sales' ? 'Sales Invoice' : 'Purchase Invoice'} - {invoice.invoiceNumber}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="w-4 h-4" />
              Excel
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
              Close
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="p-6 print:p-0">
          {/* Business Header */}
          <div className="text-center mb-6 print:mb-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {gstSettings.businessName || 'Krushi Kendra'}
            </h1>
            <p className="text-gray-600 mb-1">{gstSettings.address}</p>
            <p className="text-gray-600 mb-1">
              {gstSettings.contact && `Contact: ${gstSettings.contact}`}
            </p>
            <p className="text-gray-600 mb-1">
              {gstSettings.gstin && `GSTIN: ${formatGSTIN(gstSettings.gstin)}`}
            </p>
            <p className="text-gray-600">
              {shopStateCode && `State: ${getStateName(shopStateCode)}`}
            </p>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-6 print:mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                {type === 'sales' ? 'Bill To:' : 'Supplier:'}
              </h3>
              <p className="font-medium text-gray-900">{invoice.customerName}</p>
              <p className="text-gray-600">{invoice.customerAddress}</p>
              <p className="text-gray-600">Phone: {invoice.customerPhone}</p>
              {invoice.customerGstin && (
                <p className="text-gray-600">GSTIN: {formatGSTIN(invoice.customerGstin)}</p>
              )}
              {invoice.customerState && (
                <p className="text-gray-600">State: {getStateName(invoice.customerState)}</p>
              )}
            </div>
            <div className="text-right">
              <div className="space-y-1">
                <p><span className="font-medium">Invoice No:</span> {invoice.invoiceNumber}</p>
                <p><span className="font-medium">Date:</span> {new Date(invoice.invoiceDate).toLocaleDateString()}</p>
                <p><span className="font-medium">Place of Supply:</span> {getStateName(customerStateCode)}</p>
                <p><span className="font-medium">Payment Mode:</span> {invoice.paymentMethod}</p>
                {invoice.dueDate && (
                  <p><span className="font-medium">Due Date:</span> {new Date(invoice.dueDate).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-6 print:mb-4">
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">S.No</th>
                  <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Product</th>
                  <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">HSN</th>
                  <th className="border border-gray-300 px-3 py-2 text-left text-sm font-medium">Batch</th>
                  <th className="border border-gray-300 px-3 py-2 text-center text-sm font-medium">Qty</th>
                  <th className="border border-gray-300 px-3 py-2 text-center text-sm font-medium">Unit</th>
                  <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">Rate</th>
                  <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">Taxable Value</th>
                  <th className="border border-gray-300 px-3 py-2 text-center text-sm font-medium">GST %</th>
                  {shopStateCode === customerStateCode ? (
                    <>
                      <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">CGST</th>
                      <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">SGST</th>
                    </>
                  ) : (
                    <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">IGST</th>
                  )}
                  <th className="border border-gray-300 px-3 py-2 text-right text-sm font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {itemsWithGST.map((item, index) => (
                  <tr key={item.id}>
                    <td className="border border-gray-300 px-3 py-2 text-sm">{index + 1}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm font-medium">
                      {item.productName}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-sm">{item.hsnCode}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm">{item.batchNumber}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm text-center">{item.quantity}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm text-center">{item.unit}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.unitPrice.toFixed(2)}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.gstBreakup.taxableValue.toFixed(2)}</td>
                    <td className="border border-gray-300 px-3 py-2 text-sm text-center">{item.gstRate}%</td>
                    {shopStateCode === customerStateCode ? (
                      <>
                        <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.gstBreakup.cgstAmount.toFixed(2)}</td>
                        <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.gstBreakup.sgstAmount.toFixed(2)}</td>
                      </>
                    ) : (
                      <td className="border border-gray-300 px-3 py-2 text-sm text-right">₹{item.gstBreakup.igstAmount.toFixed(2)}</td>
                    )}
                    <td className="border border-gray-300 px-3 py-2 text-sm text-right font-medium">₹{item.gstBreakup.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-6 print:mb-4">
            <div className="w-80 space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              {totalCGST > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">CGST:</span>
                  <span>₹{totalCGST.toFixed(2)}</span>
                </div>
              )}
              {totalSGST > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">SGST:</span>
                  <span>₹{totalSGST.toFixed(2)}</span>
                </div>
              )}
              {totalIGST > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">IGST:</span>
                  <span>₹{totalIGST.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-300 pt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total:</span>
                  <span>₹{invoice.grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-300 pt-4 print:pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Terms & Conditions:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Payment due within {invoice.dueDate ? 'due date' : '30 days'}</li>
                  <li>• Goods once sold will not be taken back</li>
                  <li>• Subject to local jurisdiction</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Important Notes:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {invoice.items.some(item => requiresAgriculturalWarning(item.category)) && (
                    <li>• For agricultural use only</li>
                  )}
                  {invoice.items.some(item => requiresPoisonWarning(item.category)) && (
                    <li>• POISON - Handle with care</li>
                  )}
                  {gstSettings.pesticideLicenseNo && (
                    <li>• Pesticide License: {gstSettings.pesticideLicenseNo}</li>
                  )}
                  {gstSettings.fertilizerLicenseNo && (
                    <li>• Fertilizer License: {gstSettings.fertilizerLicenseNo}</li>
                  )}
                </ul>
              </div>
            </div>
            
            <div className="mt-6 print:mt-4 text-center">
              <div className="inline-block border-t-2 border-gray-400 pt-2">
                <p className="text-sm text-gray-600">Authorized Signatory</p>
                <p className="text-xs text-gray-500">(Stamp & Signature)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InvoicePrintTemplate
