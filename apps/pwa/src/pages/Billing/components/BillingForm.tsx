import React, { useState, useEffect, useMemo } from 'react'
import { InvoiceFormData, InvoiceItemFormData, PaymentMethod } from '../types/billing.types'
import { Customer } from '../../Customers/types/customer.types'
import { ProductWithBatches, ProductBatch, Product } from '../../Products/types/product.types'
import { getAllCustomers, addCustomer as persistCustomer, addCustomerTransaction, getCustomerById, updateCustomer as persistUpdateCustomer } from '../../Customers/utils/customerStorage'
import { getAllProducts, getAllBatches } from '../../Products/utils/productStorage'
import { formatCurrency } from '../utils/billingHelpers'
import { X, Plus, Trash2, Calculator, Search } from 'lucide-react'
import { useToast } from '../../../contexts/ToastContext'

interface BillingFormProps {
  onSubmit: (data: InvoiceFormData) => void
  onCancel: () => void
  initialData?: Partial<InvoiceFormData>
}

const BillingForm: React.FC<BillingFormProps> = ({
  onSubmit,
  onCancel,
  initialData
}) => {
  const { showSuccess, showError } = useToast()
  const [formData, setFormData] = useState<InvoiceFormData>({
    customerId: '',
    customerName: '',
    customerGstin: '',
    customerPhone: '', // ADDED: Missing property
    customerAddress: '', // ADDED: Missing property
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    billType: 'pakka',
    items: [],
    paymentMethod: 'cash',
    paymentAmount: 0,
    remarks: '',
    notes: '', // ADDED: Missing property
    terms: '' // ADDED: Missing property
  })

  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<ProductWithBatches[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [clearDueAmount, setClearDueAmount] = useState<number>(0)
  const [clearDueMode, setClearDueMode] = useState<'cash' | 'upi'>('cash')
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    village: '',
    city: '',
    state: '',
    pincode: '',
    gstin: '',
    customerType: 'retail' as const,
    creditLimit: 0,
    paymentTerms: 30
  })

  const [itemSearchQueries, setItemSearchQueries] = useState<string[]>([])
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null)

  // Load customers/products from storage
  useEffect(() => {
    (async () => {
      const [custs, prods, batches] = await Promise.all([
        getAllCustomers().catch(() => []),
        getAllProducts().catch(() => []),
        getAllBatches().catch(() => [])
      ])
      setCustomers(custs)
      // Map products with batches
      const byProduct: Record<string, ProductBatch[]> = {}
      ;(batches as ProductBatch[]).forEach(b => {
        byProduct[b.productId] = byProduct[b.productId] || []
        byProduct[b.productId].push(b)
      })
      const mapped: ProductWithBatches[] = (prods as Product[]).map(p => ({
        ...(p as any),
        batches: byProduct[p.id] || [],
        totalStock: (byProduct[p.id] || []).reduce((s, b) => s + b.stockQuantity, 0),
        totalValue: (byProduct[p.id] || []).reduce((s, b) => s + (b.stockQuantity * b.sellingPrice), 0),
        expiryAlerts: []
      }))
      setProducts(mapped)
    })()
  }, [])

  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({ ...prev, ...initialData }))
    }
  }, [initialData])

  useEffect(() => {
    if (selectedCustomer) {
      setFormData(prev => ({
        ...prev,
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        customerGstin: selectedCustomer.gstin || '',
        customerPhone: selectedCustomer.phone,
        customerAddress: selectedCustomer.address
      }))
      setClearDueAmount(Math.max(0, (selectedCustomer as any).outstandingAmount || 0))
    }
  }, [selectedCustomer])

  const handleCustomerSelect = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId)
    setSelectedCustomer(customer || null)
  }

  const handleAddItem = () => {
    const newItem: InvoiceItemFormData = {
      productId: '',
      productName: '',
      hsnCode: '',
      batchNumber: '',
      quantity: 1,
      unit: 'kg',
      costPrice: 0,
      sellingPrice: 0,
      unitPrice: 0, // ADDED: Missing property
      gstRate: 18,
      discountPercentage: 0 // ADDED: Missing property
    }
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }))
    setItemSearchQueries(prev => [...prev, ''])
  }

  const handleRemoveItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }))
    setItemSearchQueries(prev => prev.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: keyof InvoiceItemFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value }
          
          // Auto-fill product details when product is selected
          // handled in search selection
          
          return updatedItem
        }
        return item
      })
    }))
  }

  // Build searchable batch suggestions prioritized by low stock and near expiry
  const buildSuggestions = useMemo(() => {
    const list: Array<{ product: ProductWithBatches; batch: ProductBatch; score: number }>[] = formData.items.map(() => [])
    formData.items.forEach((_, idx) => {
      const q = (itemSearchQueries[idx] || '').toLowerCase().trim()
      const matches: Array<{ product: ProductWithBatches; batch: ProductBatch; score: number }> = []
      products.forEach(p => {
        (p.batches || []).forEach(batch => {
          const name = p.name.toLowerCase()
          const dealer = (batch.dealerName || '').toLowerCase()
          const batchNo = batch.batchNumber.toLowerCase()
          const expiry = (batch.expiryDate || '')
          const text = `${name} ${dealer} ${batchNo}`
          if (!q || text.includes(q)) {
            const daysUntilExpiry = expiry ? Math.ceil((new Date(expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 9999
            const lowStockFactor = Math.max(0, 1000 - batch.stockQuantity)
            const expiryFactor = Math.max(0, 1000 - daysUntilExpiry)
            const score = lowStockFactor + expiryFactor
            matches.push({ product: p, batch, score })
          }
        })
      })
      matches.sort((a, b) => b.score - a.score)
      list[idx] = matches.slice(0, 8)
    })
    return list
  }, [products, itemSearchQueries, formData.items.length])

  const selectSuggestion = (rowIndex: number, p: ProductWithBatches, batch: ProductBatch) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i !== rowIndex) return item
        const unitPrice = batch.sellingPrice
        return {
          ...item,
          productId: p.id,
          productName: p.name,
          hsnCode: p.hsnCode,
          batchNumber: batch.batchNumber,
          unit: p.unit,
          costPrice: batch.purchaseRate,
          sellingPrice: unitPrice,
          unitPrice,
          gstRate: p.gstRate
        }
      })
    }))
    setItemSearchQueries(prev => prev.map((q, i) => (i === rowIndex ? `${p.name}` : q)))
    setOpenDropdownIndex(null)
  }

  const calculateItemTotal = (item: InvoiceItemFormData) => {
    const subtotal = item.quantity * item.sellingPrice
    const gstAmount = (subtotal * item.gstRate) / 100
    return subtotal + gstAmount
  }

  const calculateInvoiceTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.sellingPrice), 0)
    const gstAmount = formData.items.reduce((sum, item) => sum + ((item.quantity * item.sellingPrice * item.gstRate) / 100), 0)
    const total = subtotal + gstAmount
    
    return { subtotal, gstAmount, total }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.items.length === 0) {
      alert('Please add at least one item to the invoice')
      return
    }
    
    if (!formData.customerId) {
      alert('Please select a customer')
      return
    }
    const { total } = calculateInvoiceTotals()
    const finalData: InvoiceFormData = {
      ...formData,
      paymentAmount: (function() {
        if (!formData.paymentMethod || formData.paymentMethod === 'credit') return formData.paymentAmount || 0
        const amt = formData.paymentAmount && formData.paymentAmount > 0 ? formData.paymentAmount : total
        return Math.min(total, amt)
      })()
    }
    onSubmit(finalData)
  }

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) {
      alert('Please fill in required customer details')
      return
    }
    
    // In a real app, this would create the customer in the database
    const customer: Customer = {
      id: `CUST${Date.now()}`,
      name: newCustomer.name,
      phone: newCustomer.phone,
      email: newCustomer.email,
      address: newCustomer.address,
      city: newCustomer.city || newCustomer.village,
      state: newCustomer.state,
      pincode: newCustomer.pincode,
      gstin: '',
      customerType: newCustomer.customerType,
      creditLimit: newCustomer.creditLimit,
      paymentTerms: newCustomer.paymentTerms,
      village: newCustomer.village,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    setCustomers(prev => [...prev, customer])
    try { (persistCustomer as any)(customer) } catch {}
    setSelectedCustomer(customer)
    setShowCustomerForm(false)
    setNewCustomer({
      name: '',
      phone: '',
      email: '',
      address: '',
      village: '',
      city: '',
      state: '',
      pincode: '',
      gstin: '',
      customerType: 'retail',
      creditLimit: 0,
      paymentTerms: 30
    })
  }

  const { subtotal, gstAmount, total } = calculateInvoiceTotals()

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Create New Invoice</h2>
        <button
          onClick={onCancel}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Customer *
            </label>
            <select
              value={formData.customerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Choose a customer</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} - {customer.phone}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setShowCustomerForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + Add New Customer
            </button>
          </div>
        </div>

        {/* Customer Details */}
        {selectedCustomer && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Customer Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Name:</span>
                <p className="font-medium">{selectedCustomer.name}</p>
              </div>
              <div>
                <span className="text-gray-500">Phone:</span>
                <p className="font-medium">{selectedCustomer.phone}</p>
              </div>
              <div>
                <span className="text-gray-500">GSTIN:</span>
                <p className="font-medium">{selectedCustomer.gstin || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-500">Type:</span>
                <p className="font-medium capitalize">{selectedCustomer.customerType}</p>
              </div>
            </div>
            <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                  <div className="text-sm text-gray-600">Current Due</div>
                  <div className="text-xl font-semibold text-red-600">{formatCurrency((selectedCustomer as any).outstandingAmount || 0)}</div>
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Clear Due Amount</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={clearDueAmount}
                      onChange={(e) => setClearDueAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
                    <select
                      value={clearDueMode}
                      onChange={(e) => setClearDueMode(e.target.value as 'cash' | 'upi')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="cash">Cash</option>
                      <option value="upi">UPI</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const cust = await getCustomerById(selectedCustomer.id)
                          const currentOutstanding = Math.max(0, (cust as any)?.outstandingAmount || 0)
                          const pay = Math.min(currentOutstanding, Math.max(0, clearDueAmount))
                          if (pay <= 0) return
                          await addCustomerTransaction({
                            id: `TXN-${Date.now()}`,
                            customerId: selectedCustomer.id,
                            transactionType: 'payment',
                            referenceNumber: `DUE-${Date.now()}`,
                            amount: pay,
                            description: 'Due cleared at billing',
                            transactionDate: new Date().toISOString(),
                            paymentMode: clearDueMode
                          } as any)
                          await persistUpdateCustomer({ ...(cust as any), outstandingAmount: Math.max(0, currentOutstanding - pay), updatedAt: new Date().toISOString() })
                          const refreshed = await getCustomerById(selectedCustomer.id)
                          setSelectedCustomer(refreshed || null)
                          setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? (refreshed as any) || c : c))
                          showSuccess('Due cleared', `₹${pay.toFixed(2)} received`)
                        } catch (err) {
                          showError('Failed to clear due', 'Please try again')
                        }
                      }}
                      className="w-full md:w-auto px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Clear Due
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invoice Date *
            </label>
            <input
              type="date"
              value={formData.invoiceDate}
              onChange={(e) => setFormData(prev => ({ ...prev, invoiceDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date *
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              disabled={formData.paymentMethod !== 'credit'}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bill Type *
            </label>
            <select
              value={formData.billType}
              onChange={(e) => setFormData(prev => ({ ...prev, billType: e.target.value as 'pakka' | 'kachha' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="pakka">Pakka Bill (Tax Invoice)</option>
              <option value="kachha">Kachha Bill (Proforma)</option>
            </select>
          </div>
        </div>

        {/* Payment Method */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method *
            </label>
            <select
              value={formData.paymentMethod as PaymentMethod}
              onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value as PaymentMethod }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="credit">Credit</option>
              <option value="advance">Advance</option>
            </select>
          </div>
          {formData.paymentMethod !== 'credit' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Amount
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.paymentAmount ?? 0}
                onChange={(e) => setFormData(prev => ({ ...prev, paymentAmount: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Invoice Items</h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Item
            </button>
          </div>

          {formData.items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No items added yet. Click "Add Item" to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Search Product / Batch *
                      </label>
                      <div className="relative">
                        <div className="flex items-center border border-gray-300 rounded-lg px-2">
                          <Search className="h-4 w-4 text-gray-400" />
                          <input
                            type="text"
                            value={itemSearchQueries[index] || ''}
                            onChange={(e) => setItemSearchQueries(prev => prev.map((q, i) => i === index ? e.target.value : (q || '')))}
                            onFocus={() => setOpenDropdownIndex(index)}
                            className="w-full px-2 py-2 focus:outline-none"
                            placeholder="Type product name/dealer/batch"
                            required
                          />
                        </div>
                        {openDropdownIndex === index && (buildSuggestions[index] || []).length > 0 && (
                          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto">
                            {(buildSuggestions[index] || []).map(({ product: p, batch }) => (
                              <button
                                key={batch.id}
                                type="button"
                                className="w-full text-left px-3 py-2 hover:bg-gray-50"
                                onClick={() => selectSuggestion(index, p, batch)}
                              >
                                <div className="text-sm font-medium text-gray-900">{p.name} <span className="text-xs text-gray-500">({p.brand})</span></div>
                                <div className="text-xs text-gray-600">{batch.expiryDate ? `Exp: ${new Date(batch.expiryDate).toLocaleDateString()}` : 'No expiry'} • Batch: {batch.batchNumber}</div>
                                <div className="text-xs text-gray-600">Dealer: {batch.dealerName || 'N/A'} • Stock: {batch.stockQuantity} {p.unit}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity *
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                      {item.productId && (
                        <div className="text-xs text-gray-500 mt-1">
                          Available: {(function() {
                            const p = products.find(pp => pp.id === item.productId)
                            const b = p?.batches.find(bb => bb.batchNumber === item.batchNumber)
                            return b?.stockQuantity ?? p?.totalStock ?? 0
                          })()} {(function() { const u = products.find(pp => pp.id === item.productId)?.unit; return u || '' })()}
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cost Price
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.costPrice}
                        onChange={(e) => handleItemChange(index, 'costPrice', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                        readOnly
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Selling Price *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.sellingPrice}
                        onChange={(e) => handleItemChange(index, 'sellingPrice', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        GST Rate (%)
                      </label>
                      <select
                        value={item.gstRate}
                        onChange={(e) => handleItemChange(index, 'gstRate', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={0}>0%</option>
                        <option value={5}>5%</option>
                        <option value={12}>12%</option>
                        <option value={18}>18%</option>
                        <option value={28}>28%</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Batch / Expiry
                      </label>
                      <input
                        type="text"
                        value={(() => {
                          const p = products.find(pp => pp.id === item.productId)
                          const b = p?.batches.find(bb => bb.batchNumber === item.batchNumber)
                          const exp = b?.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : 'No expiry'
                          return `${exp} • ${item.batchNumber || ''}`
                        })()}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        readOnly
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Total
                      </label>
                      <input
                        type="text"
                        value={formatCurrency(calculateItemTotal(item))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-semibold"
                        readOnly
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="flex items-center gap-2 px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Totals */}
        {formData.items.length > 0 && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Invoice Summary
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-right">
              <div>
                <span className="text-sm text-gray-500">Subtotal:</span>
                <p className="text-lg font-semibold">{formatCurrency(subtotal)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">GST Amount:</span>
                <p className="text-lg font-semibold">{formatCurrency(gstAmount)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Total Amount:</span>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(total)}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Items:</span>
                <p className="text-lg font-semibold">{formData.items.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Remarks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Remarks
          </label>
          <textarea
            value={formData.remarks}
            onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Any additional notes or terms..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            disabled={formData.items.length === 0}
          >
            Create Invoice
          </button>
        </div>
      </form>

      {/* Quick Add Customer Modal */}
      {showCustomerForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Add Customer</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Village Name
                </label>
                <input
                  type="text"
                  value={newCustomer.village}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, village: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-4 mt-6">
              <button
                type="button"
                onClick={() => setShowCustomerForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddCustomer}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BillingForm
