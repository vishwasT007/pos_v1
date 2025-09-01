import React from 'react'
import { ProductWithBatches } from '../types/product.types'
import { calculateProductAnalytics } from '../utils/productHelpers'
import { TrendingUp, TrendingDown, AlertTriangle, Package, DollarSign } from 'lucide-react'

interface ProductAnalyticsProps {
  product: ProductWithBatches
  sales?: any[]
  returns?: any[]
}

const ProductAnalytics: React.FC<ProductAnalyticsProps> = ({ 
  product, 
  sales = [], 
  returns = [] 
}) => {
  const analytics = calculateProductAnalytics(product, sales, returns)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-blue-600" />
        Business Analytics
      </h3>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Sales</p>
              <p className="text-2xl font-bold text-blue-900">
                ₹{analytics.totalSales.toLocaleString()}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Net Profit</p>
              <p className="text-2xl font-bold text-green-900">
                ₹{analytics.netProfit.toLocaleString()}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Avg. Profit Margin</p>
              <p className="text-2xl font-bold text-yellow-900">
                {analytics.averageProfitMargin.toFixed(1)}%
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">Total Returns</p>
              <p className="text-2xl font-bold text-red-900">
                {analytics.totalReturns}
              </p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Expiry Risk Assessment */}
      <div className="bg-orange-50 p-4 rounded-lg mb-6">
        <h4 className="text-md font-semibold text-orange-900 mb-3 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          Expiry Risk Assessment
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{analytics.expiryRisk.expired}</div>
            <div className="text-sm text-red-700">Expired</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{analytics.expiryRisk.expiringIn30Days}</div>
            <div className="text-sm text-orange-700">Expiring in 30 days</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{analytics.expiryRisk.expiringIn60Days}</div>
            <div className="text-sm text-yellow-700">Expiring in 60 days</div>
          </div>
        </div>
      </div>

      {/* Top Selling Batches */}
      {analytics.topSellingBatches.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Package className="h-4 w-4" />
            Top Selling Batches
          </h4>
          <div className="space-y-2">
            {analytics.topSellingBatches.map((batch: any, index: number) => (
              <div key={batch.batchId} className="flex items-center justify-between bg-white p-3 rounded border">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{batch.batchNumber}</p>
                    <p className="text-xs text-gray-500">
                      Qty Sold: {batch.quantitySold} {product.unit}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    ₹{batch.revenue.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stock Summary */}
      <div className="mt-6 bg-gray-50 p-4 rounded-lg">
        <h4 className="text-md font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Package className="h-4 w-4" />
          Current Stock Summary
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{product.totalStock}</div>
            <div className="text-sm text-blue-700">Total Stock ({product.unit})</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{product.batches.length}</div>
            <div className="text-sm text-green-700">Active Batches</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">₹{product.totalValue.toLocaleString()}</div>
            <div className="text-sm text-purple-700">Total Value</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductAnalytics
