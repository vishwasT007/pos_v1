import { round } from 'lodash'

export class CalculationUtils {
  static roundToTwoDecimals(value: number): number {
    return round(value, 2)
  }

  static calculateGST(amount: number, gstRate: number): number {
    return this.roundToTwoDecimals((amount * gstRate) / 100)
  }

  static calculateCGST(amount: number, gstRate: number): number {
    return this.roundToTwoDecimals(this.calculateGST(amount, gstRate) / 2)
  }

  static calculateSGST(amount: number, gstRate: number): number {
    return this.roundToTwoDecimals(this.calculateGST(amount, gstRate) / 2)
  }

  static calculateIGST(amount: number, gstRate: number): number {
    return this.calculateGST(amount, gstRate)
  }

  static calculateAmountWithGST(amount: number, gstRate: number): number {
    return this.roundToTwoDecimals(amount + this.calculateGST(amount, gstRate))
  }

  static calculateAmountWithoutGST(amountWithGST: number, gstRate: number): number {
    return this.roundToTwoDecimals(amountWithGST / (1 + gstRate / 100))
  }

  static calculateDiscount(amount: number, discountPercentage: number): number {
    return this.roundToTwoDecimals((amount * discountPercentage) / 100)
  }

  static calculateAmountAfterDiscount(amount: number, discountPercentage: number): number {
    return this.roundToTwoDecimals(amount - this.calculateDiscount(amount, discountPercentage))
  }

  static calculateProfit( sellingPrice: number, purchasePrice: number): number {
    return this.roundToTwoDecimals(sellingPrice - purchasePrice)
  }

  static calculateProfitPercentage(sellingPrice: number, purchasePrice: number): number {
    if (purchasePrice === 0) return 0
    return this.roundToTwoDecimals(((sellingPrice - purchasePrice) / purchasePrice) * 100)
  }

  static calculateLoss(sellingPrice: number, purchasePrice: number): number {
    return this.roundToTwoDecimals(purchasePrice - sellingPrice)
  }

  static calculateLossPercentage(sellingPrice: number, purchasePrice: number): number {
    if (purchasePrice === 0) return 0
    return this.roundToTwoDecimals(((purchasePrice - sellingPrice) / purchasePrice) * 100)
  }

  static calculateTotal(items: Array<{ quantity: number; rate: number }>): number {
    return this.roundToTwoDecimals(
      items.reduce((total, item) => total + (item.quantity * item.rate), 0)
    )
  }

  static calculateTotalWithTax(items: Array<{ quantity: number; rate: number; gstRate: number }>): number {
    return this.roundToTwoDecimals(
      items.reduce((total, item) => {
        const itemTotal = item.quantity * item.rate
        const gstAmount = this.calculateGST(itemTotal, item.gstRate)
        return total + itemTotal + gstAmount
      }, 0)
    )
  }

  static calculateTotalGST(items: Array<{ quantity: number; rate: number; gstRate: number }>): number {
    return this.roundToTwoDecimals(
      items.reduce((total, item) => {
        const itemTotal = item.quantity * item.rate
        const gstAmount = this.calculateGST(itemTotal, item.gstRate)
        return total + gstAmount
      }, 0)
    )
  }

  static calculateSubtotal(items: Array<{ quantity: number; rate: number }>): number {
    return this.calculateTotal(items)
  }

  static calculateGrandTotal(
    subtotal: number,
    gstAmount: number,
    discountAmount: number = 0,
    roundingAmount: number = 0
  ): number {
    return this.roundToTwoDecimals(subtotal + gstAmount - discountAmount + roundingAmount)
  }

  static calculateRounding(total: number): number {
    // Round to nearest rupee
    const rounded = Math.round(total)
    return this.roundToTwoDecimals(rounded - total)
  }

  static calculateStockValue(quantity: number, rate: number): number {
    return this.roundToTwoDecimals(quantity * rate)
  }

  static calculateAverageRate(purchases: Array<{ quantity: number; rate: number }>): number {
    if (purchases.length === 0) return 0
    
    const totalQuantity = purchases.reduce((sum, purchase) => sum + purchase.quantity, 0)
    const totalValue = purchases.reduce((sum, purchase) => sum + (purchase.quantity * purchase.rate), 0)
    
    return this.roundToTwoDecimals(totalValue / totalQuantity)
  }

  static calculateFIFOValue(quantity: number, purchases: Array<{ quantity: number; rate: number; date: Date }>): number {
    // Sort purchases by date (oldest first)
    const sortedPurchases = [...purchases].sort((a, b) => a.date.getTime() - b.date.getTime())
    
    let remainingQuantity = quantity
    let totalValue = 0
    
    for (const purchase of sortedPurchases) {
      if (remainingQuantity <= 0) break
      
      const quantityToUse = Math.min(remainingQuantity, purchase.quantity)
      totalValue += quantityToUse * purchase.rate
      remainingQuantity -= quantityToUse
    }
    
    return this.roundToTwoDecimals(totalValue)
  }

  static calculateLIFOValue(quantity: number, purchases: Array<{ quantity: number; rate: number; date: Date }>): number {
    // Sort purchases by date (newest first)
    const sortedPurchases = [...purchases].sort((a, b) => b.date.getTime() - a.date.getTime())
    
    let remainingQuantity = quantity
    let totalValue = 0
    
    for (const purchase of sortedPurchases) {
      if (remainingQuantity <= 0) break
      
      const quantityToUse = Math.min(remainingQuantity, purchase.quantity)
      totalValue += quantityToUse * purchase.rate
      remainingQuantity -= quantityToUse
    }
    
    return this.roundToTwoDecimals(totalValue)
  }

  static calculateWeightedAverageRate(purchases: Array<{ quantity: number; rate: number }>): number {
    if (purchases.length === 0) return 0
    
    const totalQuantity = purchases.reduce((sum, purchase) => sum + purchase.quantity, 0)
    const totalValue = purchases.reduce((sum, purchase) => sum + (purchase.quantity * purchase.rate), 0)
    
    return this.roundToTwoDecimals(totalValue / totalQuantity)
  }

  static calculateEMI(principal: number, rate: number, tenure: number): number {
    const monthlyRate = rate / (12 * 100)
    const numberOfPayments = tenure * 12
    
    if (monthlyRate === 0) return principal / numberOfPayments
    
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments) / 
                (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
    
    return this.roundToTwoDecimals(emi)
  }

  static calculateInterest(principal: number, rate: number, time: number): number {
    return this.roundToTwoDecimals((principal * rate * time) / 100)
  }

  static calculateCompoundInterest(principal: number, rate: number, time: number, frequency: number = 1): number {
    const amount = principal * Math.pow(1 + (rate / (100 * frequency)), frequency * time)
    return this.roundToTwoDecimals(amount - principal)
  }

  static calculatePercentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return 0
    return this.roundToTwoDecimals(((newValue - oldValue) / oldValue) * 100)
  }

  static calculateGrowthRate(initialValue: number, finalValue: number, timePeriod: number): number {
    if (initialValue === 0 || timePeriod === 0) return 0
    
    const growthRate = Math.pow(finalValue / initialValue, 1 / timePeriod) - 1
    return this.roundToTwoDecimals(growthRate * 100)
  }
}
