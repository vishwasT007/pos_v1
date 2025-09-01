import React from 'react'
import { ProductStats as ProductStatsType } from '../types/product.types'
import { formatCurrency } from '../utils/productHelpers'
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  DollarSign, 
  Archive,
  CheckCircle
} from 'lucide-react'

interface ProductStatsProps {
  stats: ProductStatsType
}

const ProductStats: React.FC<ProductStatsProps> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts.toString(),
      icon: Package,
      color: 'bg-blue-500',
      description: 'Active products in inventory'
    },
    {
      title: 'Total Stock',
      value: stats.totalStock.toString(),
      icon: Archive,
      color: 'bg-green-500',
      description: 'Total quantity across all batches'
    },
    {
      title: 'Inventory Value',
      value: formatCurrency(stats.totalValue),
      icon: DollarSign,
      color: 'bg-emerald-500',
      description: 'Total value at selling price'
    },
    {
      title: 'Low Stock Alert',
      value: stats.lowStockProducts.toString(),
      icon: AlertTriangle,
      color: 'bg-yellow-500',
      description: 'Below reorder level'
    },
    {
      title: 'Expiring Soon',
      value: stats.expiringProducts.toString(),
      icon: Clock,
      color: 'bg-orange-500',
      description: 'Expiring in 60 days'
    },
    {
      title: 'Expired Products',
      value: stats.expiredProducts.toString(),
      icon: AlertTriangle,
      color: 'bg-red-500',
      description: 'Past expiry date'
    },
    {
      title: 'Active Products',
      value: stats.activeProducts.toString(),
      icon: CheckCircle,
      color: 'bg-purple-500',
      description: 'Currently available for sale'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                {stat.title}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {stat.description}
              </p>
            </div>
            <div className={`${stat.color} p-3 rounded-full`}>
              <stat.icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProductStats
