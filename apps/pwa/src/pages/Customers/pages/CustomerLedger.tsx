import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getCustomerById, getAllCustomerTransactions } from '../utils/customerStorage'
import { getAllInvoices } from '../../Billing/utils/billingStorage'
import { postCustomerPayment } from '../../../services/LedgerService'

const agingBuckets = (dueDate?: string) => {
  if (!dueDate) return '0-30'
  const days = Math.floor((Date.now() - new Date(dueDate).getTime()) / (1000 * 60 * 60 * 24))
  if (days <= 30) return '0-30'
  if (days <= 60) return '31-60'
  if (days <= 90) return '61-90'
  return '90+'
}

const CustomerLedger: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [customer, setCustomer] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [tab, setTab] = useState<'transactions' | 'bills' | 'summary'>('transactions')
  const [payAmount, setPayAmount] = useState<number>(0)
  const [payMode, setPayMode] = useState<'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'credit'>('cash')

  useEffect(() => {
    (async () => {
      if (!id) return
      const c = await getCustomerById(id)
      setCustomer(c || null)
      const tx = await getAllCustomerTransactions()
      setTransactions(tx.filter(t => t.customerId === id).sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()))
      const inv = await getAllInvoices()
      setInvoices(inv.filter((i: any) => i.customerId === id))
    })()
  }, [id])

  const outstanding = useMemo(() => customer?.outstandingAmount || 0, [customer])
  const aging = useMemo(() => {
    const buckets = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 }
    invoices.forEach((inv: any) => {
      if ((inv.outstandingAmount || 0) > 0) buckets[agingBuckets(inv.dueDate)] += inv.outstandingAmount
    })
    return buckets
  }, [invoices])

  if (!customer) return <div className="p-6">Loading...</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Ledger</h1>
          <p className="text-gray-600">{customer.name} • {customer.phone}{customer.gstin ? ` • GSTIN: ${customer.gstin}` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            step={0.01}
            value={payAmount}
            onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
            className="px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Amount"
          />
          <select value={payMode} onChange={(e) => setPayMode(e.target.value as any)} className="px-3 py-2 border border-gray-300 rounded-lg">
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank</option>
            <option value="cheque">Cheque</option>
          </select>
          <button
            onClick={async () => {
              if (!id || (payAmount || 0) <= 0) return
              await postCustomerPayment(id, payAmount, payMode, `LEDGER-${Date.now()}`, 'Ledger payment')
              const tx = await getAllCustomerTransactions()
              setTransactions(tx.filter(t => t.customerId === id).sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()))
              const c = await getCustomerById(id)
              setCustomer(c || null)
              setPayAmount(0)
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Record Payment
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-6 border-b border-gray-200 mb-4">
          <button className={`py-2 ${tab==='transactions' ? 'border-b-2 border-green-600 text-green-700' : 'text-gray-600'}`} onClick={() => setTab('transactions')}>Transactions</button>
          <button className={`py-2 ${tab==='bills' ? 'border-b-2 border-green-600 text-green-700' : 'text-gray-600'}`} onClick={() => setTab('bills')}>Bills</button>
          <button className={`py-2 ${tab==='summary' ? 'border-b-2 border-green-600 text-green-700' : 'text-gray-600'}`} onClick={() => setTab('summary')}>Outstanding Summary</button>
        </div>

        {tab === 'transactions' && (
          <div className="overflow-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ref</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map(t => (
                  <tr key={t.id}>
                    <td className="px-4 py-2 text-sm">{new Date(t.transactionDate).toLocaleString()}</td>
                    <td className="px-4 py-2 text-sm capitalize">{t.transactionType.replace('_',' ')}</td>
                    <td className="px-4 py-2 text-sm">{t.referenceNumber}</td>
                    <td className="px-4 py-2 text-sm">{t.paymentMode || '-'}</td>
                    <td className="px-4 py-2 text-sm text-right">₹{t.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'bills' && (
          <div className="overflow-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Grand</th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Outstanding</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Aging</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {invoices.filter((i: any) => (i.outstandingAmount || 0) > 0).map((i: any) => (
                  <tr key={i.id}>
                    <td className="px-4 py-2 text-sm">{i.invoiceNumber}</td>
                    <td className="px-4 py-2 text-sm">{new Date(i.invoiceDate).toLocaleDateString()}</td>
                    <td className="px-4 py-2 text-sm text-right">₹{i.grandTotal.toFixed(2)}</td>
                    <td className="px-4 py-2 text-sm text-right">₹{(i.outstandingAmount||0).toFixed(2)}</td>
                    <td className="px-4 py-2 text-sm">{agingBuckets(i.dueDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'summary' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-gray-600 text-sm">Total Outstanding</div>
              <div className="text-2xl font-bold text-red-600">₹{outstanding.toFixed(2)}</div>
            </div>
            {(['0-30', '31-60', '61-90', '90+'] as const).map(b => (
              <div key={b} className="p-4 bg-gray-50 rounded-lg">
                <div className="text-gray-600 text-sm">{b} days</div>
                <div className="text-xl font-semibold">₹{(aging[b] || 0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomerLedger


