import { useState } from 'react'
import { BatchFormData, Product } from '../types/product.types'
import { validateBatchData } from '../utils/productHelpers'
import { X, Save } from 'lucide-react'
import { sampleDealers } from '../data/sampleProducts'

interface BatchFormProps {
  product: Product
  batch?: BatchFormData
  onSubmit: (batchData: BatchFormData) => void
  onCancel: () => void
}

const BatchForm: React.FC<BatchFormProps> = ({
  product,
  batch,
  onSubmit,
  onCancel
}) => {
  const [formData, setFormData] = useState<BatchFormData>(
    batch
      ? { ...batch }
      : {
          productId: product.id,
          batchNumber: '',
          expiryDate: '',
          mrp: 0,
          purchaseRate: 0,
          sellingPrice: 0,
          stockQuantity: 0,
          location: '',
          dealerId: '',
          dealerName: '',
          purchaseDate: new Date().toISOString().split('T')[0]
        }
  )

  const [errors, setErrors] = useState<string[]>([])

  const handleInputChange = (field: keyof BatchFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const validation = validateBatchData(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setErrors([])
    onSubmit(formData)
  }

  const calculateProfitMargin = () => {
    if (formData.purchaseRate === 0) return 0
    return ((formData.sellingPrice - formData.purchaseRate) / formData.purchaseRate) * 100
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Add New Batch
          </h2>
          <p className="text-sm text-gray-600">
            Product: {product.name} ({product.brand})
          </p>
        </div>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Batch Information */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Batch Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch Number *
              </label>
              <input
                type="text"
                value={formData.batchNumber}
                onChange={(e) => handleInputChange('batchNumber', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter batch number"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expiry Date *
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Date *
              </label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => handleInputChange('purchaseDate', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Warehouse A - Rack 1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dealer *
              </label>
              <select
                value={formData.dealerId}
                onChange={(e) => {
                  const dealer = sampleDealers.find(d => d.id === e.target.value)
                  handleInputChange('dealerId', e.target.value)
                  handleInputChange('dealerName', dealer?.name || '')
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Select Dealer</option>
                {sampleDealers.map(dealer => (
                  <option key={dealer.id} value={dealer.id}>
                    {dealer.name} ({dealer.gstin})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pricing Information */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing & Stock</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                MRP (Maximum Retail Price) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.mrp}
                onChange={(e) => handleInputChange('mrp', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Rate *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.purchaseRate}
                onChange={(e) => handleInputChange('purchaseRate', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selling Price *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.sellingPrice}
                onChange={(e) => handleInputChange('sellingPrice', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.stockQuantity}
                onChange={(e) => handleInputChange('stockQuantity', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="0"
                required
              />
            </div>
          </div>

          {/* Profit Margin Display */}
          {formData.purchaseRate > 0 && formData.sellingPrice > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Profit Margin:</span>
                <span className={`font-semibold ${calculateProfitMargin() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {calculateProfitMargin().toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600">Profit per unit:</span>
                <span className={`font-semibold ${(formData.sellingPrice - formData.purchaseRate) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{(formData.sellingPrice - formData.purchaseRate).toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Dealer Information */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Supplier Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dealer ID
            </label>
            <input
              type="text"
              value={formData.dealerId}
              onChange={(e) => handleInputChange('dealerId', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter dealer ID"
            />
          </div>
        </div>

        {/* Error Display */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</h4>
            <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            Add Batch
          </button>
        </div>
      </form>
    </div>
  )
}

export default BatchForm
