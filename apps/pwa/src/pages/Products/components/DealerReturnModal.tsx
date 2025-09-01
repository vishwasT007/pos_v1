import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { X, RotateCcw, Save, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react'
import { ProductWithBatches } from '../types/product.types'
import { DealerReturnItem as StorageDealerReturnItem } from '../utils/productHelpers'

// Local interface for modal state
interface DealerReturnItem {
  batchId: string
  productId: string
  productName: string
  batchNumber: string
  dealerName: string
  dealerId: string
  quantity: number
  maxQuantity: number
  unit: string
  purchaseRate: number
  expiryDate: string
  isExpired: boolean
  returnReason: string
}

interface DealerReturnModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (returnData: {
    dealerId: string
    dealerName: string
    items: StorageDealerReturnItem[]
    returnDate: string
    notes: string
  }) => Promise<void>
  products: ProductWithBatches[]
  selectedBatchId?: string
  selectedProductId?: string
}

interface ValidationErrors {
  dealer?: string
  returnDate?: string
  items?: string[]
  general?: string
}

const DealerReturnModal: React.FC<DealerReturnModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  products,
  selectedBatchId,
  selectedProductId
}) => {
  // State
  const [returnItems, setReturnItems] = useState<DealerReturnItem[]>([])
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [selectedDealerId, setSelectedDealerId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [isSuccess, setIsSuccess] = useState(false)

  // Get all expired batches from all products
  const expiredBatches = useMemo(() => {
    const batches: DealerReturnItem[] = []
    
    products.forEach(product => {
      product.batches.forEach(batch => {
        if (batch.expiryDate && new Date(batch.expiryDate) < new Date() && batch.stockQuantity > 0) {
          batches.push({
            batchId: batch.id,
            productId: product.id,
            productName: product.name,
            batchNumber: batch.batchNumber,
            dealerName: batch.dealerName || 'Unknown Dealer',
            dealerId: batch.dealerId || '',
            quantity: 0,
            maxQuantity: batch.stockQuantity,
            unit: product.unit,
            purchaseRate: batch.purchaseRate,
            expiryDate: batch.expiryDate,
            isExpired: true,
            returnReason: 'Expired Product'
          })
        }
      })
    })
    
    return batches
  }, [products])

  // Get unique dealers from expired batches
  const dealers = useMemo(() => {
    const dealerMap = new Map<string, string>()
    expiredBatches.forEach(batch => {
      if (batch.dealerId && batch.dealerName) {
        dealerMap.set(batch.dealerId, batch.dealerName)
      }
    })
    return Array.from(dealerMap.entries()).map(([id, name]) => ({ id, name }))
  }, [expiredBatches])

  // Filter batches by selected dealer
  const dealerBatches = useMemo(() => {
    if (!selectedDealerId) return expiredBatches
    return expiredBatches.filter(batch => batch.dealerId === selectedDealerId)
  }, [expiredBatches, selectedDealerId])

  // Initialize with selected batch if provided
  useEffect(() => {
    if (selectedBatchId && selectedProductId) {
      const batch = expiredBatches.find(b => b.batchId === selectedBatchId && b.productId === selectedProductId)
      if (batch) {
        setSelectedDealerId(batch.dealerId)
        setReturnItems([{
          ...batch,
          quantity: batch.maxQuantity // Return full quantity
        }])
      }
    } else if (selectedProductId) {
      // Return all expired batches for the product
      const productBatches = expiredBatches.filter(b => b.productId === selectedProductId)
      if (productBatches.length > 0) {
        setSelectedDealerId(productBatches[0].dealerId)
        setReturnItems(productBatches.map(batch => ({
          ...batch,
          quantity: batch.maxQuantity // Return full quantity
        })))
      }
    }
  }, [selectedBatchId, selectedProductId, expiredBatches])

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setErrors({})
      setIsSuccess(false)
      setIsLoading(false)
    }
  }, [isOpen])

  // Validation function
  const validateForm = useCallback((): ValidationErrors => {
    const newErrors: ValidationErrors = {}

    if (!selectedDealerId?.trim()) {
      newErrors.dealer = 'Please select a dealer'
    }

    if (!returnDate?.trim()) {
      newErrors.returnDate = 'Return date is required'
    } else if (new Date(returnDate) > new Date()) {
      newErrors.returnDate = 'Return date cannot be in the future'
    }

    const selectedItems = returnItems.filter(item => item.quantity > 0)
    if (selectedItems.length === 0) {
      newErrors.items = ['Please select at least one item to return']
    } else {
      const itemErrors: string[] = []
      selectedItems.forEach((item, index) => {
        if (item.quantity > item.maxQuantity) {
          itemErrors.push(`Item ${index + 1}: Quantity cannot exceed available stock`)
        }
        if (!item.returnReason?.trim()) {
          itemErrors.push(`Item ${index + 1}: Return reason is required`)
        }
      })
      if (itemErrors.length > 0) {
        newErrors.items = itemErrors
      }
    }

    return newErrors
  }, [selectedDealerId, returnDate, returnItems])

  // Handle quantity change with validation
  const handleQuantityChange = useCallback((batchId: string, quantity: number) => {
    setReturnItems(prev => prev.map(item => 
      item.batchId === batchId 
        ? { ...item, quantity: Math.min(Math.max(0, quantity), item.maxQuantity) }
        : item
    ))
    // Clear errors when user makes changes
    setErrors(prev => ({ ...prev, items: undefined }))
  }, [])

  // Handle reason change
  const handleReasonChange = useCallback((batchId: string, reason: string) => {
    setReturnItems(prev => prev.map(item => 
      item.batchId === batchId 
        ? { ...item, returnReason: reason }
        : item
    ))
    // Clear errors when user makes changes
    setErrors(prev => ({ ...prev, items: undefined }))
  }, [])

  // Handle dealer selection
  const handleDealerChange = useCallback((dealerId: string) => {
    setSelectedDealerId(dealerId)
    setErrors(prev => ({ ...prev, dealer: undefined }))
  }, [])

  // Handle date change
  const handleDateChange = useCallback((date: string) => {
    setReturnDate(date)
    setErrors(prev => ({ ...prev, returnDate: undefined }))
  }, [])

  // Handle select all
  const handleSelectAll = useCallback(() => {
    setReturnItems(dealerBatches.map(batch => ({
      ...batch,
      quantity: batch.maxQuantity
    })))
    setErrors(prev => ({ ...prev, items: undefined }))
  }, [dealerBatches])

  // Handle clear all
  const handleClearAll = useCallback(() => {
    setReturnItems(dealerBatches.map(batch => ({
      ...batch,
      quantity: 0
    })))
    setErrors(prev => ({ ...prev, items: undefined }))
  }, [dealerBatches])

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    // Validate form
    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const selectedItems = returnItems.filter(item => item.quantity > 0)
    
    if (selectedItems.length === 0) {
      setErrors({ general: 'Please select at least one item to return' })
      return
    }

    const dealer = dealers.find(d => d.id === selectedDealerId)
    if (!dealer) {
      setErrors({ general: 'Invalid dealer selected' })
      return
    }

    setIsLoading(true)
    setErrors({})

    try {
      // Convert to storage format
      const storageItems: StorageDealerReturnItem[] = selectedItems.map(item => ({
        id: `${item.batchId}-${Date.now()}`,
        returnId: '', // Will be set by storage
        batchId: item.batchId,
        productId: item.productId,
        productName: item.productName,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unit: item.unit,
        purchaseRate: item.purchaseRate,
        returnValue: item.quantity * item.purchaseRate,
        returnReason: item.returnReason,
        expiryDate: item.expiryDate
      }))

      await onSubmit({
        dealerId: selectedDealerId,
        dealerName: dealer.name,
        items: storageItems,
        returnDate,
        notes
      })

      setIsSuccess(true)
      // Close modal after 2 seconds
      setTimeout(() => {
        onClose()
      }, 2000)

    } catch (error) {
      console.error('Error creating dealer return:', error)
      setErrors({ 
        general: error instanceof Error ? error.message : 'Failed to create dealer return. Please try again.' 
      })
    } finally {
      setIsLoading(false)
    }
  }, [validateForm, returnItems, selectedDealerId, dealers, returnDate, notes, onSubmit, onClose])

  // Calculate totals
  const totalReturnValue = useMemo(() => 
    returnItems.reduce((sum, item) => sum + (item.quantity * item.purchaseRate), 0), 
    [returnItems]
  )

  const selectedItemsCount = useMemo(() => 
    returnItems.filter(item => item.quantity > 0).length, 
    [returnItems]
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RotateCcw className="w-6 h-6 text-red-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Return to Dealer</h2>
                <p className="text-sm text-gray-600">Select expired products to return to dealer</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Success Message */}
          {isSuccess && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <h3 className="text-sm font-medium text-green-800">Return Created Successfully!</h3>
                  <p className="text-sm text-green-600">
                    The dealer return has been created and stock has been updated.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Messages */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-600">{errors.general}</p>
                </div>
              </div>
            </div>
          )}

          {/* Warning Alert */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Expired Products</h3>
                <p className="text-sm text-red-600">
                  These products have expired and should be returned to the dealer for credit or replacement.
                </p>
              </div>
            </div>
          </div>

          {/* Dealer Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Dealer *
            </label>
            <select
              value={selectedDealerId}
              onChange={(e) => handleDealerChange(e.target.value)}
              disabled={isLoading}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.dealer ? 'border-red-300' : 'border-gray-300'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <option value="">Select a dealer</option>
              {dealers.map(dealer => (
                <option key={dealer.id} value={dealer.id}>
                  {dealer.name}
                </option>
              ))}
            </select>
            {errors.dealer && (
              <p className="mt-1 text-sm text-red-600">{errors.dealer}</p>
            )}
          </div>

          {/* Return Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Return Date *
            </label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => handleDateChange(e.target.value)}
              disabled={isLoading}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.returnDate ? 'border-red-300' : 'border-gray-300'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
            {errors.returnDate && (
              <p className="mt-1 text-sm text-red-600">{errors.returnDate}</p>
            )}
          </div>

          {/* Items Selection */}
          {selectedDealerId && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Expired Products ({dealerBatches.length} items)
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSelectAll}
                    disabled={isLoading}
                    className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:opacity-50"
                  >
                    Select All
                  </button>
                  <button
                    onClick={handleClearAll}
                    disabled={isLoading}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {errors.items && (
                <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <ul className="text-sm text-red-600">
                    {errors.items.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {dealerBatches.map((batch) => (
                  <div key={batch.batchId} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{batch.productName}</h4>
                        <p className="text-sm text-gray-600">
                          Batch: {batch.batchNumber} • Expires: {new Date(batch.expiryDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Purchase Rate</p>
                        <p className="font-medium text-gray-900">₹{batch.purchaseRate}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Available Stock
                        </label>
                        <p className="text-sm text-gray-900">{batch.maxQuantity} {batch.unit}</p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Return Quantity *
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={batch.maxQuantity}
                          value={batch.quantity}
                          onChange={(e) => handleQuantityChange(batch.batchId, parseInt(e.target.value) || 0)}
                          disabled={isLoading}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-red-500 focus:border-red-500 disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Return Value
                        </label>
                        <p className="text-sm font-medium text-gray-900">
                          ₹{(batch.quantity * batch.purchaseRate).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Return Reason
                        </label>
                        <select
                          value={batch.returnReason}
                          onChange={(e) => handleReasonChange(batch.batchId, e.target.value)}
                          disabled={isLoading}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-red-500 focus:border-red-500 disabled:opacity-50"
                        >
                          <option value="Expired Product">Expired Product</option>
                          <option value="Damaged Product">Damaged Product</option>
                          <option value="Quality Issues">Quality Issues</option>
                          <option value="Wrong Product">Wrong Product</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          {selectedItemsCount > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-800 mb-2">Return Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-blue-600">Items Selected:</span>
                  <span className="font-medium text-blue-800 ml-2">{selectedItemsCount}</span>
                </div>
                <div>
                  <span className="text-blue-600">Total Value:</span>
                  <span className="font-medium text-blue-800 ml-2">₹{totalReturnValue.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-blue-600">Dealer:</span>
                  <span className="font-medium text-blue-800 ml-2">
                    {dealers.find(d => d.id === selectedDealerId)?.name}
                  </span>
                </div>
                <div>
                  <span className="text-blue-600">Return Date:</span>
                  <span className="font-medium text-blue-800 ml-2">{returnDate}</span>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isLoading}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                errors.returnDate ? 'border-red-300' : 'border-gray-300'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              placeholder="Add any additional notes about the return..."
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedItemsCount === 0 || isLoading}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Return...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Create Return Invoice
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DealerReturnModal
