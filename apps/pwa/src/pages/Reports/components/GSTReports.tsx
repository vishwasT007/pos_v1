import React, { useState, useEffect, useMemo } from 'react'
import { Download, FileText, FileSpreadsheet, Calendar, Filter } from 'lucide-react'
import { getAllInvoices } from '../../Billing/utils/billingStorage'
import { getAllCustomerTransactions } from '../../Customers/utils/customerStorage'
import { getAllDealerTransactions } from '../../Dealers/utils/dealerStorage'
import { getAllProducts } from '../../Products/utils/productStorage'
import { getGSTSettings, getStateName } from '../../../utils/gstUtils'

interface GSTReportData {
  gstr1: any[]
  gstr2: any[]
  gstr3b: any
  hsnSummary: any[]
}

interface GSTReportsProps {
  onExport: (type: string, format: string) => void
}

const GSTReports: React.FC<GSTReportsProps> = ({ onExport }) => {
  const [activeTab, setActiveTab] = useState<'gstr1' | 'gstr2' | 'gstr3b' | 'hsn'>('gstr1')
  const [dateFilter, setDateFilter] = useState<{ month: string; year: string }>({
    month: new Date().getMonth().toString(),
    year: new Date().getFullYear().toString()
  })
  const [reportData, setReportData] = useState<GSTReportData>({
    gstr1: [],
    gstr2: [],
    gstr3b: {},
    hsnSummary: []
  })

  const months = [
    { value: '0', label: 'January' },
    { value: '1', label: 'February' },
    { value: '2', label: 'March' },
    { value: '3', label: 'April' },
    { value: '4', label: 'May' },
    { value: '5', label: 'June' },
    { value: '6', label: 'July' },
    { value: '7', label: 'August' },
    { value: '8', label: 'September' },
    { value: '9', label: 'October' },
    { value: '10', label: 'November' },
    { value: '11', label: 'December' }
  ]

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  useEffect(() => {
    loadReportData()
  }, [dateFilter])

  const loadReportData = async () => {
    try {
      const invoices = await getAllInvoices()
      const customerTx = await getAllCustomerTransactions()
      const dealerTx = await getAllDealerTransactions()
      const products = await getAllProducts()

      // Filter data by selected month/year
      const startDate = new Date(parseInt(dateFilter.year), parseInt(dateFilter.month), 1)
      const endDate = new Date(parseInt(dateFilter.year), parseInt(dateFilter.month) + 1, 0)

      const filteredInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.invoiceDate)
        return invDate >= startDate && invDate <= endDate
      })

      const filteredCustomerTx = customerTx.filter(tx => {
        const txDate = new Date(tx.transactionDate)
        return txDate >= startDate && txDate <= endDate
      })

      const filteredDealerTx = dealerTx.filter(tx => {
        const txDate = new Date(tx.transactionDate)
        return txDate >= startDate && txDate <= endDate
      })

      // Generate GSTR-1 (Sales)
      const gstr1 = filteredInvoices.map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        invoiceDate: inv.invoiceDate,
        customerName: inv.customerName,
        customerGstin: inv.customerGstin || 'URP',
        placeOfSupply: inv.customerState || 'Same as supplier',
        reverseCharge: 'N',
        items: inv.items.map(item => ({
          hsnCode: item.hsnCode,
          productName: item.productName,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice,
          taxableValue: item.quantity * item.unitPrice,
          gstRate: item.gstRate,
          gstAmount: (item.quantity * item.unitPrice * item.gstRate) / 100
        }))
      }))

      // Generate GSTR-2 (Purchases) - Placeholder for now
      const gstr2 = filteredDealerTx
        .filter(tx => tx.transactionType === 'purchase')
        .map(tx => ({
          referenceNumber: tx.referenceNumber,
          transactionDate: tx.transactionDate,
          dealerName: 'Dealer', // TODO: Get dealer name
          dealerGstin: 'URP', // TODO: Get dealer GSTIN
          placeOfSupply: 'Same as supplier',
          reverseCharge: 'N',
          amount: tx.amount,
          gstAmount: 0 // TODO: Calculate from purchase items
        }))

      // Generate GSTR-3B Summary
      const gstr3b = {
        outwardTaxable: filteredInvoices.reduce((sum, inv) => sum + inv.subtotal, 0),
        outwardCGST: filteredInvoices.reduce((sum, inv) => sum + (inv.gstAmount / 2), 0),
        outwardSGST: filteredInvoices.reduce((sum, inv) => sum + (inv.gstAmount / 2), 0),
        outwardIGST: 0, // TODO: Calculate IGST for inter-state
        inwardTaxable: filteredDealerTx
          .filter(tx => tx.transactionType === 'purchase')
          .reduce((sum, tx) => sum + tx.amount, 0),
        inwardCGST: 0, // TODO: Calculate from purchase items
        inwardSGST: 0, // TODO: Calculate from purchase items
        inwardIGST: 0 // TODO: Calculate from purchase items
      }

      // Generate HSN Summary
      const hsnMap = new Map()
      filteredInvoices.forEach(inv => {
        inv.items.forEach(item => {
          const key = item.hsnCode
          if (!hsnMap.has(key)) {
            hsnMap.set(key, {
              hsnCode: key,
              productName: item.productName,
              quantity: 0,
              unit: item.unit,
              taxableValue: 0,
              gstAmount: 0
            })
          }
          const existing = hsnMap.get(key)
          existing.quantity += item.quantity
          existing.taxableValue += item.quantity * item.unitPrice
          existing.gstAmount += (item.quantity * item.unitPrice * item.gstRate) / 100
        })
      })

      const hsnSummary = Array.from(hsnMap.values())

      setReportData({ gstr1, gstr2, gstr3b, hsnSummary })
    } catch (error) {
      console.error('Error loading GST report data:', error)
    }
  }

  const handleExport = (reportType: string, format: string) => {
    onExport(reportType, format)
  }

  const renderGSTR1 = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">GSTR-1 (Sales)</h3>
        <button
          onClick={() => handleExport('gstr1', 'csv')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
      
      <div className="overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">GSTIN</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Place of Supply</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Taxable Value</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">GST Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reportData.gstr1.map((row, index) => (
              <tr key={index}>
                <td className="px-4 py-2 text-sm">{row.invoiceNumber}</td>
                <td className="px-4 py-2 text-sm">{new Date(row.invoiceDate).toLocaleDateString()}</td>
                <td className="px-4 py-2 text-sm">{row.customerName}</td>
                <td className="px-4 py-2 text-sm">{row.customerGstin}</td>
                <td className="px-4 py-2 text-sm">{row.placeOfSupply}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.items.reduce((sum, item) => sum + item.taxableValue, 0).toFixed(2)}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.items.reduce((sum, item) => sum + item.gstAmount, 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderGSTR2 = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">GSTR-2 (Purchases)</h3>
        <button
          onClick={() => handleExport('gstr2', 'csv')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
      
      <div className="overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Supplier</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">GSTIN</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Place of Supply</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">GST Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reportData.gstr2.map((row, index) => (
              <tr key={index}>
                <td className="px-4 py-2 text-sm">{row.referenceNumber}</td>
                <td className="px-4 py-2 text-sm">{new Date(row.transactionDate).toLocaleDateString()}</td>
                <td className="px-4 py-2 text-sm">{row.dealerName}</td>
                <td className="px-4 py-2 text-sm">{row.dealerGstin}</td>
                <td className="px-4 py-2 text-sm">{row.placeOfSupply}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.amount.toFixed(2)}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.gstAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderGSTR3B = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">GSTR-3B Summary</h3>
        <button
          onClick={() => handleExport('gstr3b', 'csv')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Outward Supplies</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Taxable Value:</span>
              <span className="font-medium">₹{reportData.gstr3b.outwardTaxable.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">CGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.outwardCGST.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">SGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.outwardSGST.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.outwardIGST.toFixed(2)}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Inward Supplies</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Taxable Value:</span>
              <span className="font-medium">₹{reportData.gstr3b.inwardTaxable.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">CGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.inwardCGST.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">SGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.inwardSGST.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">IGST:</span>
              <span className="font-medium">₹{reportData.gstr3b.inwardIGST.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderHSNSummary = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">HSN Summary</h3>
        <button
          onClick={() => handleExport('hsn', 'csv')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
      
      <div className="overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">HSN Code</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Unit</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Taxable Value</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">GST Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reportData.hsnSummary.map((row, index) => (
              <tr key={index}>
                <td className="px-4 py-2 text-sm font-medium">{row.hsnCode}</td>
                <td className="px-4 py-2 text-sm">{row.productName}</td>
                <td className="px-4 py-2 text-sm text-center">{row.quantity}</td>
                <td className="px-4 py-2 text-sm text-center">{row.unit}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.taxableValue.toFixed(2)}</td>
                <td className="px-4 py-2 text-sm text-right">₹{row.gstAmount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Report Period:</span>
          </div>
          <select
            value={dateFilter.month}
            onChange={(e) => setDateFilter(prev => ({ ...prev, month: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
          <select
            value={dateFilter.year}
            onChange={(e) => setDateFilter(prev => ({ ...prev, year: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {years.map(year => (
              <option key={year} value={year.toString()}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('gstr1')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'gstr1'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            GSTR-1 (Sales)
          </button>
          <button
            onClick={() => setActiveTab('gstr2')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'gstr2'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            GSTR-2 (Purchases)
          </button>
          <button
            onClick={() => setActiveTab('gstr3b')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'gstr3b'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            GSTR-3B Summary
          </button>
          <button
            onClick={() => setActiveTab('hsn')}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'hsn'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            HSN Summary
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'gstr1' && renderGSTR1()}
          {activeTab === 'gstr2' && renderGSTR2()}
          {activeTab === 'gstr3b' && renderGSTR3B()}
          {activeTab === 'hsn' && renderHSNSummary()}
        </div>
      </div>
    </div>
  )
}

export default GSTReports
