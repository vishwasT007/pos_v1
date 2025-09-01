import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { 
  Package, 
  ShoppingCart, 
  Edit, 
  Trash2, 
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown
} from 'lucide-react'
import { cn, formatCurrency, getStockStatus, getExpiryStatus } from '../../lib/utils'

export interface ProductCardProps {
  id: string
  name: string
  category: string
  dealer: string
  mrp: number
  saleRate: number
  purchaseRate: number
  currentStock: number
  minStock: number
  unit: string
  gstPercentage: number
  expiryDate?: Date | null
  barcode?: string
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToCart?: (id: string) => void
  className?: string
}

export function ProductCard({
  id,
  name,
  category,
  dealer,
  mrp,
  saleRate,
  purchaseRate,
  currentStock,
  minStock,
  unit,
  gstPercentage,
  expiryDate,
  barcode,
  onEdit,
  onDelete,
  onAddToCart,
  className
}: ProductCardProps) {
  const stockStatus = getStockStatus(currentStock, minStock)
  const expiryStatus = getExpiryStatus(expiryDate)
  const profitMargin = saleRate - purchaseRate
  const profitPercentage = (profitMargin / purchaseRate) * 100

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'low':
        return 'bg-warning text-warning-foreground'
      case 'out':
        return 'bg-destructive text-destructive-foreground'
      default:
        return 'bg-success text-success-foreground'
    }
  }

  const getExpiryStatusColor = (status: string) => {
    switch (status) {
      case 'expired':
        return 'bg-destructive text-destructive-foreground'
      case 'expiring':
        return 'bg-warning text-warning-foreground'
      default:
        return 'bg-success text-success-foreground'
    }
  }

  const getProfitIndicator = () => {
    if (profitPercentage > 20) {
      return <TrendingUp className="h-4 w-4 text-success" />
    } else if (profitPercentage < 10) {
      return <TrendingDown className="h-4 w-4 text-warning" />
    }
    return null
  }

  return (
    <Card className={cn("hover:shadow-md transition-shadow duration-200", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold truncate text-foreground">
              {name}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {category}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {unit}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(id)}
                className="h-8 w-8"
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(id)}
                className="h-8 w-8 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stock Information */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Stock:</span>
            <span className="font-medium">{currentStock}</span>
          </div>
          <Badge className={getStockStatusColor(stockStatus)}>
            {stockStatus === 'low' && <AlertTriangle className="h-3 w-3 mr-1" />}
            {stockStatus === 'out' ? 'Out of Stock' : 
             stockStatus === 'low' ? 'Low Stock' : 'In Stock'}
          </Badge>
        </div>

        {/* Expiry Information */}
        {expiryDate && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Expires:</span>
              <span className="font-medium">
                {expiryDate.toLocaleDateString()}
              </span>
            </div>
            <Badge className={getExpiryStatusColor(expiryStatus)}>
              {expiryStatus === 'expired' ? 'Expired' : 
               expiryStatus === 'expiring' ? 'Expiring Soon' : 'Valid'}
            </Badge>
          </div>
        )}

        {/* Pricing Information */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div>
            <p className="text-xs text-muted-foreground">MRP</p>
            <p className="font-semibold text-lg">{formatCurrency(mrp)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Sale Rate</p>
            <p className="font-semibold text-lg text-primary">
              {formatCurrency(saleRate)}
            </p>
          </div>
        </div>

        {/* Profit Information */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <p className="text-xs text-muted-foreground">Profit Margin</p>
            <div className="flex items-center gap-1">
              <span className="font-semibold">{formatCurrency(profitMargin)}</span>
              <span className="text-xs text-muted-foreground">
                ({profitPercentage.toFixed(1)}%)
              </span>
              {getProfitIndicator()}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">GST</p>
            <p className="font-medium">{gstPercentage}%</p>
          </div>
        </div>

        {/* Dealer Information */}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground mb-1">Dealer</p>
          <p className="text-sm font-medium truncate">{dealer}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {onAddToCart && (
            <Button 
              onClick={() => onAddToCart(id)}
              className="flex-1"
              size="sm"
              disabled={stockStatus === 'out'}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
          )}
        </div>

        {/* Barcode */}
        {barcode && (
          <div className="pt-2 border-t text-center">
            <p className="text-xs text-muted-foreground mb-1">Barcode</p>
            <p className="text-xs font-mono bg-muted px-2 py-1 rounded">
              {barcode}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
