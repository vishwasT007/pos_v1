import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getDealerById, getAllDealerTransactions } from '../utils/dealerStorage'
import { postDealerPayment } from '../../../services/LedgerService'

const agingBuckets = (dueDate?: string) => {
  if (!dueDate) return '0-30'
  const days = Math.floor((Date.now() - new Date(dueDate).getTime()) / (1000 * 60 * 60 * 24))
  if (days <= 30) return '0-30'
  if (days <= 60) return '31-60'
  if (days <= 90) return '61-90'
  return '90+'
}

const DealerLedger: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [dealer, setDealer] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [tab, setTab] = useState<'transactions' | 'bills' | 'summary'>('transactions')
  const [payAmount, setPayAmount] = useState<number>(0)
  const [payMode, setPayMode] = useState<'cash' | 'upi' | 'bank_transfer' | 'cheque'>('cash')

  useEffect(() => {
    (async () => {
      if (!id) return
      const d = await getDealerById(id)
      setDealer(d || null)
      const tx = await getAllDealerTransactions()
      setTransactions(tx.filter(t => t.dealerId === id).sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()))
    })()
  }, [id])

  const payables = useMemo(() => {
    const debit = transactions.filter(t => t.transactionType === 'purchase').reduce((s, t) => s + t.amount, 0)
    const credit = transactions.filter(t => t.transactionType !== 'purchase').reduce((s, t) => s + t.amount, 0)
    return Math.max(0, debit - credit)
  }, [transactions])

  if (!dealer) return <div className="p-6">Loading...</div>

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dealer Ledger</h1>
          <p className="text-gray-600">{dealer.name} • {dealer.phone}{dealer.gstin ? ` • GSTIN: ${dealer.gstin}` : ''}</p>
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
              await postDealerPayment(id, payAmount, payMode, `LEDGER-${Date.now()}`, 'Dealer payment')
              const tx = await getAllDealerTransactions()
              setTransactions(tx.filter(t => t.dealerId === id).sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()))
              setPayAmount(0)
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Pay Dealer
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
          <div className="text-sm text-gray-500">Integrate purchase list here after purchase persistence is added.</div>
        )}

        {tab === 'summary' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-gray-600 text-sm">Total Payables</div>
              <div className="text-2xl font-bold text-red-600">₹{payables.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DealerLedger


