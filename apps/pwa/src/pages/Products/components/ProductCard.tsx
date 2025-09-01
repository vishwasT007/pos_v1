import React from 'react'
import { ProductWithBatches } from '../types/product.types'
import { 
  formatCurrency, 
  getStockStatus, 
  getStockStatusColor, 
  getStockStatusText,
  getExpiryStatus,
  getExpiryAlertColor,
  getExpiryAlertText
} from '../utils/productHelpers'
import { Package, Clock, Archive, Edit, Trash2, Plus, RotateCcw } from 'lucide-react'

interface ProductCardProps {
  product: ProductWithBatches
  onEdit: (product: ProductWithBatches) => void
  onDelete: (productId: string) => void
  onAddBatch: (productId: string) => void
  onEditBatch: (batchId: string) => void
  onReturnToDealer?: (batchId: string, productId: string) => void
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onEdit,
  onDelete,
  onAddBatch,
  onEditBatch,
  onReturnToDealer
}) => {
  const stockStatus = getStockStatus(product)
  const stockStatusColor = getStockStatusColor(stockStatus)
  const stockStatusText = getStockStatusText(stockStatus)

  // Check if any batches are expired
  const hasExpiredBatches = product.batches.some(batch => {
    if (!batch.expiryDate) return false
    return new Date(batch.expiryDate) < new Date()
  })

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {product.name}
          </h3>
          <p className="text-sm text-gray-600">
            {product.brand} • {product.category}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${stockStatusColor}`}>
            {stockStatusText}
          </span>
          {product.isActive ? (
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
              Active
            </span>
          ) : (
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
              Inactive
            </span>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Package className="h-4 w-4" />
          <span>HSN: {product.hsnCode}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Archive className="h-4 w-4" />
          <span>Unit: {product.unit}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>GST: {product.gstRate}%</span>
        </div>
      </div>

      {/* Stock Information */}
      <div className="bg-gray-50 p-3 rounded-lg mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Stock Summary</span>
          <span className="text-sm text-gray-500">{product.batches.length} batches</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Total Stock</p>
            <p className="font-semibold text-gray-900">{product.totalStock} {product.unit}</p>
          </div>
          <div>
            <p className="text-gray-500">Total Value</p>
            <p className="font-semibold text-gray-900">{formatCurrency(product.totalValue)}</p>
          </div>
        </div>
        <div className="mt-2">
          <p className="text-gray-500 text-xs">Reorder Level: {product.reorderLevel} {product.unit}</p>
        </div>
      </div>

      {/* Batch Information */}
      {product.batches.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Batches</h4>
          <div className="space-y-2">
            {product.batches.slice(0, 2).map((batch) => {
              const expiryStatus = batch.expiryDate ? getExpiryStatus(batch.expiryDate) : 'good'
              const expiryColor = getExpiryAlertColor(expiryStatus)
              const expiryText = getExpiryAlertText(expiryStatus)
              const isExpired = batch.expiryDate && new Date(batch.expiryDate) < new Date()
              
              return (
                <div key={batch.id} className="bg-white border border-gray-200 rounded p-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-700">{batch.batchNumber}</span>
                    <span className={`px-2 py-1 rounded-full ${expiryColor}`}>
                      {expiryText}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                    <span>Qty: {batch.stockQuantity} {product.unit}</span>
                    <span>₹{batch.sellingPrice}</span>
                  </div>
                  {batch.dealerName && (
                    <div className="text-xs text-blue-600 mt-1">
                      Dealer: {batch.dealerName}
                    </div>
                  )}
                  {batch.expiryDate && (
                    <div className="text-xs text-gray-500 mt-1">
                      Expires: {new Date(batch.expiryDate).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex justify-end gap-1 mt-2">
                    {isExpired && onReturnToDealer && (
                      <button
                        className="text-xs text-red-700 bg-red-100 hover:bg-red-200 rounded px-2 py-1 flex items-center gap-1"
                        onClick={() => onReturnToDealer(batch.id, product.id)}
                        title="Return expired batch to dealer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Return
                      </button>
                    )}
                    <button
                      className="text-xs text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded px-2 py-1"
                      onClick={() => onEditBatch(batch.id)}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              )
            })}
            {product.batches.length > 2 && (
              <p className="text-xs text-gray-500 text-center">
                +{product.batches.length - 2} more batches
              </p>
            )}
          </div>
        </div>
      )}

      {/* Expiry Alerts */}
      {product.expiryAlerts.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Expiry Alerts
          </h4>
          <div className="space-y-1">
            {product.expiryAlerts.slice(0, 2).map((alert) => (
              <div key={alert.batchId} className="flex items-center justify-between text-xs">
                <span className="text-gray-600">{alert.batchNumber}</span>
                <span className={`px-2 py-1 rounded-full ${getExpiryAlertColor(alert.alertLevel === 'critical' ? 'critical' : alert.alertLevel === 'warning' ? 'warning' : 'good')}`}>
                  {alert.daysUntilExpiry} days
                </span>
              </div>
            ))}
            {product.expiryAlerts.length > 2 && (
              <p className="text-xs text-gray-500 text-center">
                +{product.expiryAlerts.length - 2} more alerts
              </p>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
        <button
          onClick={() => onAddBatch(product.id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Batch
        </button>
        {hasExpiredBatches && onReturnToDealer && (
          <button
            onClick={() => onReturnToDealer('multiple', product.id)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
            title="Return all expired batches to dealer"
          >
            <RotateCcw className="h-4 w-4" />
            Return Expired
          </button>
        )}
        <button
          onClick={() => onEdit(product)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
        >
          <Edit className="h-4 w-4" />
          Edit
        </button>
        <button
          onClick={() => onDelete(product.id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>
    </div>
  )
}

export default ProductCard
