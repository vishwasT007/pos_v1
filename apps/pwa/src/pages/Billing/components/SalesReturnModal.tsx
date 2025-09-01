import React, { useEffect, useMemo, useState } from 'react'
import type { Invoice } from '../types/billing.types'
import { X } from 'lucide-react'

interface Props {
  invoice: Invoice | null
  isOpen: boolean
  onClose: () => void
  onSubmit: (items: Array<{ invoiceItemId: string; productId: string; productName: string; batchNumber: string; unit: string; unitPrice: number; gstRate: number; quantity: number }>) => void
}

const SalesReturnModal: React.FC<Props> = ({ invoice, isOpen, onClose, onSubmit }) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  useEffect(() => {
    if (invoice) {
      const initial: Record<string, number> = {}
      invoice.items.forEach((it) => { initial[it.id] = 0 })
      setQuantities(initial)
    }
  }, [invoice])

  if (!isOpen || !invoice) return null

  const selectedCount = useMemo(() => Object.values(quantities).filter(q => (q || 0) > 0).length, [quantities])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Sales Return - {invoice.invoiceNumber}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-auto">
          {invoice.items.map((it) => (
            <div key={it.id} className="border border-gray-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{it.productName}</div>
                  <div className="text-xs text-gray-600">Batch: {it.batchNumber} • Sold: {it.quantity} {it.unit}</div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={it.quantity}
                    value={quantities[it.id] ?? 0}
                    onChange={(e) => setQuantities(prev => ({ ...prev, [it.id]: Math.min(it.quantity, Math.max(0, parseInt(e.target.value) || 0)) }))}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <span className="text-sm text-gray-500">{it.unit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Cancel</button>
          <button
            disabled={selectedCount === 0}
            onClick={() => {
              const items = invoice.items
                .filter(it => (quantities[it.id] || 0) > 0)
                .map(it => ({
                  invoiceItemId: it.id,
                  productId: it.productId,
                  productName: it.productName,
                  batchNumber: it.batchNumber,
                  unit: it.unit,
                  unitPrice: it.unitPrice,
                  gstRate: it.gstRate,
                  quantity: quantities[it.id]
                }))
              onSubmit(items)
            }}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
          >
            Issue Return
          </button>
        </div>
      </div>
    </div>
  )
}

export default SalesReturnModal


