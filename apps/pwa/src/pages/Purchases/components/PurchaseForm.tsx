import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2, Save, Calendar } from 'lucide-react'
import { PurchaseFormData, PurchaseItemFormData } from '../types/purchase.types'
import { validatePurchaseData } from '../utils/purchaseHelpers'

// Mock data - in real app, these would come from props or context
const mockProducts = [
  { id: 'prod-1', name: 'Organic Fertilizer NPK 20-20-20', hsnCode: '3101', gstRate: 5, unit: 'kg' },
  { id: 'prod-2', name: 'Hybrid Maize Seeds', hsnCode: '1005', gstRate: 0, unit: 'kg' },
  { id: 'prod-3', name: 'Pesticide - Cypermethrin', hsnCode: '3808', gstRate: 18, unit: 'liters' },
  { id: 'prod-4', name: 'Bio Pesticide - Neem Oil', hsnCode: '3808', gstRate: 5, unit: 'liters' },
  { id: 'prod-5', name: 'Micronutrient Mix', hsnCode: '3104', gstRate: 12, unit: 'kg' },
  { id: 'prod-6', name: 'Irrigation Drip Lines', hsnCode: '3917', gstRate: 18, unit: 'meters' },
  { id: 'prod-7', name: 'Garden Tools Set', hsnCode: '8201', gstRate: 18, unit: 'sets' },
  { id: 'prod-8', name: 'Soil Testing Kit', hsnCode: '9027', gstRate: 12, unit: 'pieces' }
]

const mockDealers = [
  { id: 'dealer-1', name: 'Rajesh Kumar', company: 'Kumar Agro Solutions', gstin: '27AABCK1234Z1Z5' },
  { id: 'dealer-2', name: 'Priya Sharma', company: 'Sharma Seeds & Fertilizers', gstin: '12ABCDS5678Y2Y6' },
  { id: 'dealer-3', name: 'Amit Patel', company: 'Patel Pesticides Ltd', gstin: '24EFGHP9012X3X7' }
]

interface PurchaseFormProps {
  mode: 'add' | 'edit'
  initialData?: PurchaseFormData
  onSubmit: (data: PurchaseFormData) => void
  onCancel: () => void
}

const PurchaseForm: React.FC<PurchaseFormProps> = ({ mode, initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<PurchaseFormData>({
    dealerId: '',
    dealerName: '',
    dealerGstin: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [],
    transportationCost: 0,
    remarks: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    }
  }, [initialData])

  const handleInputChange = (field: keyof PurchaseFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const addItem = () => {
    const newItem: PurchaseItemFormData = {
      productId: '',
      productName: '',
      hsnCode: '',
      batchNumber: '',
      quantity: 1,
      unit: 'kg',
      costPrice: 0,
      gstRate: 0
    }
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }))
  }

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }))
  }

  const updateItem = (index: number, field: keyof PurchaseItemFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const handleProductChange = (index: number, productId: string) => {
    const product = mockProducts.find(p => p.id === productId)
    if (product) {
      updateItem(index, 'productId', productId)
      updateItem(index, 'productName', product.name)
      updateItem(index, 'hsnCode', product.hsnCode)
      updateItem(index, 'gstRate', product.gstRate)
      updateItem(index, 'unit', product.unit)
    }
  }

  const calculateTotals = () => {
    if (formData.items.length === 0) return { subtotal: 0, gstAmount: 0, totalAmount: 0 }
    
    const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0)
    const gstAmount = formData.items.reduce((sum, item) => sum + (item.quantity * item.costPrice * item.gstRate / 100), 0)
    const totalAmount = subtotal + gstAmount + formData.transportationCost
    
    return { subtotal, gstAmount, totalAmount }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const validationResult = validatePurchaseData(formData)
    if (!validationResult.isValid) {
      setErrors(validationResult.errors)
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
    } catch (error) {
      console.error('Error submitting purchase:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDealerChange = (dealerId: string) => {
    const dealer = mockDealers.find(d => d.id === dealerId)
    if (dealer) {
      setFormData(prev => ({
        ...prev,
        dealerId,
        dealerName: dealer.name,
        dealerGstin: dealer.gstin
      }))
    }
  }

  const totals = calculateTotals()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {mode === 'add' ? 'Add New Purchase' : 'Edit Purchase'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Number
              </label>
              <input
                type="text"
                value={`PO-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => handleInputChange('purchaseDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <Calendar className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Delivery Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.expectedDeliveryDate}
                  onChange={(e) => handleInputChange('expectedDeliveryDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <Calendar className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transportation Cost
              </label>
              <input
                type="number"
                value={formData.transportationCost}
                onChange={(e) => handleInputChange('transportationCost', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>
          </div>

          {/* Dealer Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Dealer
            </label>
            <select
              value={formData.dealerId}
              onChange={(e) => handleDealerChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a dealer</option>
              {mockDealers.map(dealer => (
                <option key={dealer.id} value={dealer.id}>
                  {dealer.name} - {dealer.company}
                </option>
              ))}
            </select>
            {formData.dealerId && (
              <div className="mt-2 text-sm text-gray-600">
                <p>GSTIN: {formData.dealerGstin}</p>
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Purchase Items</h3>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </div>

            {formData.items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No items added yet. Click "Add Item" to start.
              </div>
            ) : (
              <div className="space-y-4">
                {formData.items.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Product
                        </label>
                        <select
                          value={item.productId}
                          onChange={(e) => handleProductChange(index, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Select product</option>
                          {mockProducts.map(product => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Quantity
                        </label>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="1"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Cost Price
                        </label>
                        <input
                          type="number"
                          value={item.costPrice}
                          onChange={(e) => updateItem(index, 'costPrice', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          GST Rate (%)
                        </label>
                        <input
                          type="number"
                          value={item.gstRate}
                          onChange={(e) => updateItem(index, 'gstRate', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          max="28"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          HSN Code
                        </label>
                        <input
                          type="text"
                          value={item.hsnCode}
                          onChange={(e) => updateItem(index, 'hsnCode', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., 3101"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Batch Number
                        </label>
                        <input
                          type="text"
                          value={item.batchNumber}
                          onChange={(e) => updateItem(index, 'batchNumber', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., BATCH-001"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Unit
                        </label>
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => updateItem(index, 'unit', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., kg, liters"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Item Total: ₹{((item.quantity * item.costPrice) * (1 + item.gstRate / 100)).toFixed(2)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Totals */}
          {formData.items.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">₹{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST Amount:</span>
                  <span className="font-medium">₹{totals.gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transportation:</span>
                  <span className="font-medium">₹{formData.transportationCost.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                    <span className="text-lg font-semibold text-gray-900">₹{totals.totalAmount.toFixed(2)}</span>
                  </div>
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
              onChange={(e) => handleInputChange('remarks', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Any additional notes or special instructions..."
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
              disabled={isSubmitting || formData.items.length === 0}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Saving...' : mode === 'add' ? 'Create Purchase' : 'Update Purchase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PurchaseForm
