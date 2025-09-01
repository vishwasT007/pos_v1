import React, { useEffect, useState } from 'react'
import { X, User, Phone, Mail, MapPin, Building, CreditCard, Calendar, TrendingUp, AlertTriangle } from 'lucide-react'
import { Customer } from '../types/customer.types'
import { formatCurrency, formatDate, getCustomerTypeColor, getOutstandingStatusColor, getOutstandingStatusText } from '../utils/customerHelpers'
import { getAllCustomerTransactions, addCustomerTransaction, updateCustomer as persistUpdateCustomer } from '../utils/customerStorage'
import { getAllInvoices } from '../../Billing/utils/billingStorage'
import type { Invoice } from '../../Billing/types/billing.types'
import type { CustomerTransaction } from '../types/customer.types'

interface CustomerViewProps {
  customer: Customer | null
  isOpen: boolean
  onClose: () => void
  onEdit: (customer: Customer) => void
}

const CustomerView: React.FC<CustomerViewProps> = ({
  customer,
  isOpen,
  onClose,
  onEdit
}) => {
  const [transactions, setTransactions] = useState<CustomerTransaction[]>([])
  const [outstanding, setOutstanding] = useState<number>(customer?.outstandingAmount ?? 0)
  const [isPayOpen, setIsPayOpen] = useState(false)
  const [payAmount, setPayAmount] = useState<number>(0)
  const [payMode, setPayMode] = useState<'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit'>('cash')
  const [activeTab, setActiveTab] = useState<'transactions' | 'bills'>('transactions')
  const [invoices, setInvoices] = useState<Invoice[]>([])

  useEffect(() => {
    let isActive = true
    if (isOpen && customer) {
      setOutstanding(customer.outstandingAmount ?? 0)
      ;(async () => {
        try {
          const txns = await getAllCustomerTransactions()
          if (!isActive) return
          const filtered = (txns || []).filter(t => t.customerId === customer.id)
          filtered.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
          setTransactions(filtered)
          const invs = await getAllInvoices()
          if (!isActive) return
          const invFiltered = (invs || []).filter(i => i.customerId === customer.id)
          invFiltered.sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime())
          setInvoices(invFiltered)
        } catch {
          setTransactions([])
          setInvoices([])
        }
      })()
    }
    return () => { isActive = false }
  }, [isOpen, customer?.id])

  if (!isOpen || !customer) return null

  const handleEdit = () => {
    onEdit(customer)
    onClose()
  }

  const openRecordPayment = () => {
    setPayAmount(Math.max(0, outstanding))
    setIsPayOpen(true)
  }

  const submitPayment = async () => {
    const payable = Math.max(0, Math.min(payAmount, outstanding))
    if (payable <= 0) {
      setIsPayOpen(false)
      return
    }
    try {
      const newTxn: CustomerTransaction = {
        id: `TXN-${Date.now()}`,
        customerId: customer.id,
        transactionType: 'payment',
        referenceNumber: `PAY-${Date.now()}`,
        amount: payable,
        description: 'Payment received',
        transactionDate: new Date().toISOString(),
        paymentMode: payMode
      }
      await addCustomerTransaction(newTxn)
      const newOutstanding = Math.max(0, outstanding - payable)
      await persistUpdateCustomer({ ...customer, outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() })
      setOutstanding(newOutstanding)
      setTransactions(prev => [newTxn, ...prev])
      setIsPayOpen(false)
    } catch {
      // noop
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <User className="w-6 h-6 mr-2 text-blue-600" />
              Customer Details
            </h2>
            <p className="text-sm text-gray-600">View complete customer information</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={openRecordPayment}
              className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
            >
              Record Payment
            </button>
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors text-sm"
            >
              Edit Customer
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Customer Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                <p className="text-lg font-semibold text-gray-900">{customer.name}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Customer Type</label>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCustomerTypeColor(customer.customerType)}`}>
                  {customer.customerType}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{customer.phone}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                {customer.email ? (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 text-gray-400 mr-2" />
                    <p className="text-gray-900">{customer.email}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No email provided</p>
                )}
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-green-600" />
              Address Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Complete Address</label>
                <p className="text-gray-900">{customer.address}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Village/Town</label>
                  <p className="text-gray-900">{customer.village}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">District</label>
                  <p className="text-gray-900">{customer.district}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">State</label>
                  <p className="text-gray-900">{customer.state}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Pincode</label>
                  <p className="text-gray-900">{customer.pincode}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">GST Number</label>
                  {customer.gstNumber ? (
                    <div className="flex items-center">
                      <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                      <p className="text-gray-900 font-mono text-sm">{customer.gstNumber}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No GST number</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
              Financial Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <label className="block text-sm font-medium text-gray-500 mb-2">Total Purchases</label>
                <p className="text-2xl font-bold text-blue-600">{customer.totalPurchases}</p>
                <p className="text-xs text-gray-500">Orders</p>
              </div>
              
              <div className="text-center">
                <label className="block text-sm font-medium text-gray-500 mb-2">Total Amount</label>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(customer.totalAmount ?? 0)}</p>
                <p className="text-xs text-gray-500">Revenue</p>
              </div>
              
              <div className="text-center">
                <label className="block text-sm font-medium text-gray-500 mb-2">Outstanding</label>
                <p className={`text-2xl font-bold ${getOutstandingStatusColor(customer.outstandingAmount ?? 0)}`}>
                  {formatCurrency(customer.outstandingAmount ?? 0)}
                </p>
                <p className="text-xs text-gray-500">{getOutstandingStatusText(customer.outstandingAmount ?? 0)}</p>
              </div>
              
              <div className="text-center">
                <label className="block text-sm font-medium text-gray-500 mb-2">Average Order</label>
                <p className="text-2xl font-bold text-purple-600">
                  {(customer.totalPurchases ?? 0) > 0 ? formatCurrency((customer.totalAmount ?? 0) / (customer.totalPurchases ?? 1)) : '₹0'}
                </p>
                <p className="text-xs text-gray-500">Per Order</p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Building className="w-5 h-5 mr-2 text-purple-600" />
              Additional Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Account Status</label>
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    customer.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {customer.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Last Purchase</label>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">
                    {customer.lastPurchaseDate ? formatDate(customer.lastPurchaseDate) : 'Never'}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Customer Since</label>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{formatDate(customer.createdAt)}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <p className="text-gray-900">{formatDate(customer.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Outstanding Warning */}
          {(customer.outstandingAmount ?? 0) > 10000 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-orange-800">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-medium">High Outstanding Amount</h3>
              </div>
              <p className="text-orange-700 mt-2">
                This customer has an outstanding amount of {formatCurrency(customer.outstandingAmount ?? 0)}.
              </p>
            </div>
          )}

          {/* Tabs Switcher */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-3 py-1.5 rounded-md text-sm ${activeTab === 'transactions' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab('bills')}
              className={`px-3 py-1.5 rounded-md text-sm ${activeTab === 'bills' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              Bills
            </button>
          </div>

          {activeTab === 'transactions' ? (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <span className="font-medium">Transactions</span>
                <button
                  onClick={openRecordPayment}
                  className="px-3 py-1.5 bg-green-600 text-white rounded-md text-sm hover:bg-green-700"
                >
                  Record Payment
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Balance Impact</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-center text-gray-500" colSpan={6}>No transactions found</td>
                      </tr>
                    )}
                    {transactions.map((t) => {
                      const isIncrease = t.transactionType === 'sale'
                      const impactSign = isIncrease ? '+' : '-'
                      return (
                        <tr key={t.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-sm text-gray-700">{formatDate(t.transactionDate)}</td>
                          <td className="px-4 py-2 text-sm text-gray-700 capitalize">{t.transactionType.replace('_', ' ')}</td>
                          <td className="px-4 py-2 text-sm text-gray-700">{t.referenceNumber}</td>
                          <td className="px-4 py-2 text-sm text-gray-700 capitalize">{t.paymentMode || '-'}</td>
                          <td className="px-4 py-2 text-sm text-gray-900 text-right">{formatCurrency(t.amount)}</td>
                          <td className={`px-4 py-2 text-sm text-right font-medium ${isIncrease ? 'text-red-600' : 'text-green-600'}`}>
                            {impactSign}{formatCurrency(t.amount)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 font-medium">Bills</div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {invoices.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-center text-gray-500" colSpan={4}>No bills found</td>
                      </tr>
                    )}
                    {invoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900 font-medium">{inv.invoiceNumber}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{formatDate(inv.invoiceDate)}</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{formatCurrency(inv.grandTotal)}</td>
                        <td className="px-4 py-2 text-sm text-gray-700 capitalize">{inv.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
      {isPayOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Record Payment</h3>
              <button onClick={() => setIsPayOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (Outstanding: {formatCurrency(outstanding)})</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={payAmount}
                  onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button onClick={() => setIsPayOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
                <button onClick={submitPayment} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Record</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerView
