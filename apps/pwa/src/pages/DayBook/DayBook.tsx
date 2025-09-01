import React, { useEffect, useMemo, useState } from 'react'
import { getAllCustomerTransactions } from '../Customers/utils/customerStorage'
import { getAllDealerTransactions } from '../Dealers/utils/dealerStorage'

type Mode = 'cash' | 'upi' | 'bank'

const DayBook: React.FC = () => {
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0])
  const [customerTx, setCustomerTx] = useState<any[]>([])
  const [dealerTx, setDealerTx] = useState<any[]>([])

  useEffect(() => {
    (async () => {
      const c = await getAllCustomerTransactions()
      const d = await getAllDealerTransactions()
      setCustomerTx(c)
      setDealerTx(d)
    })()
  }, [])

  const rows = useMemo(() => {
    const data: Array<{ mode: Mode; type: 'inflow' | 'outflow'; amount: number; source: string; ref: string }>[] = [] as any
    const ymd = date
    const inflowFromCustomers = customerTx.filter(t => new Date(t.transactionDate).toISOString().startsWith(ymd) && (t.transactionType === 'payment' || t.transactionType === 'advance_payment'))
    const outflowToDealers = dealerTx.filter(t => new Date(t.transactionDate).toISOString().startsWith(ymd) && (t.transactionType === 'payment'))
    const saleCash = customerTx.filter(t => new Date(t.transactionDate).toISOString().startsWith(ymd) && t.transactionType === 'sale' && (t.paymentMode === 'cash' || t.paymentMode === 'upi'))
    const entries: any[] = []
    inflowFromCustomers.forEach(t => entries.push({ mode: (t.paymentMode === 'bank_transfer' ? 'bank' : t.paymentMode) as Mode, type: 'inflow', amount: t.amount, source: 'Customer Payment', ref: t.referenceNumber }))
    saleCash.forEach(t => entries.push({ mode: (t.paymentMode === 'bank_transfer' ? 'bank' : t.paymentMode) as Mode, type: 'inflow', amount: t.amount, source: 'Cash Sale', ref: t.referenceNumber }))
    outflowToDealers.forEach(t => entries.push({ mode: (t.paymentMode === 'bank_transfer' ? 'bank' : t.paymentMode) as Mode, type: 'outflow', amount: t.amount, source: 'Dealer Payment', ref: t.referenceNumber }))
    return entries
  }, [date, customerTx, dealerTx])

  const totals = useMemo(() => {
    const init = { cash: { inflow: 0, outflow: 0 }, upi: { inflow: 0, outflow: 0 }, bank: { inflow: 0, outflow: 0 } }
    rows.forEach(r => { (init as any)[r.mode][r.type] += r.amount })
    return init
  }, [rows])

  const closing = useMemo(() => ({
    cash: totals.cash.inflow - totals.cash.outflow,
    upi: totals.upi.inflow - totals.upi.outflow,
    bank: totals.bank.inflow - totals.bank.outflow
  }), [totals])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Day Book</h1>
          <p className="text-gray-600">Daily inflows and outflows by mode</p>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['cash','upi','bank'] as Mode[]).map(mode => (
          <div key={mode} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="text-gray-700 font-medium uppercase">{mode}</div>
            <div className="mt-2 text-sm text-gray-600">Inflow: <span className="font-semibold text-green-700">₹{(totals as any)[mode].inflow.toFixed(2)}</span></div>
            <div className="text-sm text-gray-600">Outflow: <span className="font-semibold text-red-700">₹{(totals as any)[mode].outflow.toFixed(2)}</span></div>
            <div className="mt-1 text-lg font-bold">Closing: ₹{(closing as any)[mode].toFixed(2)}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-4 py-2 border-b border-gray-200 font-medium">Entries</div>
        <div className="overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Ref</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rows.map((r, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2 text-sm uppercase">{r.mode}</td>
                  <td className="px-4 py-2 text-sm capitalize">{r.type}</td>
                  <td className="px-4 py-2 text-sm">{r.source}</td>
                  <td className="px-4 py-2 text-sm">{r.ref}</td>
                  <td className="px-4 py-2 text-sm text-right">₹{r.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DayBook


