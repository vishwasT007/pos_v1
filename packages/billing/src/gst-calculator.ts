import { GSTCalculation, BillItem } from './types'

export class GSTCalculator {
  private static instance: GSTCalculator

  private constructor() {}

  public static getInstance(): GSTCalculator {
    if (!GSTCalculator.instance) {
      GSTCalculator.instance = new GSTCalculator()
    }
    return GSTCalculator.instance
  }

  /**
   * Calculate GST for a single item
   */
  public calculateItemGST(
    quantity: number,
    rate: number,
    gstPercentage: number,
    discount: number = 0
  ): {
    taxableAmount: number
    gstAmount: number
    total: number
  } {
    const grossAmount = quantity * rate
    const discountAmount = (grossAmount * discount) / 100
    const taxableAmount = grossAmount - discountAmount
    const gstAmount = (taxableAmount * gstPercentage) / 100
    const total = taxableAmount + gstAmount

    return {
      taxableAmount: this.roundToTwoDecimals(taxableAmount),
      gstAmount: this.roundToTwoDecimals(gstAmount),
      total: this.roundToTwoDecimals(total)
    }
  }

  /**
   * Calculate GST for multiple items
   */
  public calculateItemsGST(items: BillItem[]): {
    subTotal: number
    totalDiscount: number
    totalGST: number
    totalAmount: number
    itemCalculations: BillItem[]
  } {
    let subTotal = 0
    let totalDiscount = 0
    let totalGST = 0

    const itemCalculations = items.map(item => {
      const calculation = this.calculateItemGST(
        item.quantity,
        item.rate,
        item.gstPercentage,
        item.discount
      )

      subTotal += item.quantity * item.rate
      totalDiscount += (item.quantity * item.rate * item.discount) / 100
      totalGST += calculation.gstAmount

      return {
        ...item,
        gstAmount: calculation.gstAmount,
        total: calculation.total
      }
    })

    const totalAmount = subTotal - totalDiscount + totalGST

    return {
      subTotal: this.roundToTwoDecimals(subTotal),
      totalDiscount: this.roundToTwoDecimals(totalDiscount),
      totalGST: this.roundToTwoDecimals(totalGST),
      totalAmount: this.roundToTwoDecimals(totalAmount),
      itemCalculations
    }
  }

  /**
   * Calculate GST breakdown (CGST, SGST, IGST)
   */
  public calculateGSTBreakdown(
    items: BillItem[],
    customerState: string,
    shopState: string
  ): GSTCalculation {
    const { subTotal, totalDiscount, totalGST, totalAmount } = this.calculateItemsGST(items)
    const taxableAmount = subTotal - totalDiscount

    // Check if IGST applies (inter-state) or CGST+SGST (intra-state)
    const isInterState = customerState !== shopState

    let cgstAmount = 0
    let sgstAmount = 0
    let igstAmount = 0

    if (isInterState) {
      // Inter-state: IGST applies
      igstAmount = totalGST
    } else {
      // Intra-state: CGST + SGST applies
      cgstAmount = totalGST / 2
      sgstAmount = totalGST / 2
    }

    return {
      taxableAmount: this.roundToTwoDecimals(taxableAmount),
      cgstAmount: this.roundToTwoDecimals(cgstAmount),
      sgstAmount: this.roundToTwoDecimals(sgstAmount),
      igstAmount: this.roundToTwoDecimals(igstAmount),
      totalGST: this.roundToTwoDecimals(totalGST),
      totalAmount: this.roundToTwoDecimals(totalAmount)
    }
  }

  /**
   * Calculate bill totals with additional discount
   */
  public calculateBillTotals(
    items: BillItem[],
    additionalDiscount: number = 0,
    additionalDiscountType: 'percentage' | 'fixed' = 'percentage'
  ): {
    subTotal: number
    itemDiscount: number
    additionalDiscount: number
    taxableAmount: number
    gstAmount: number
    totalAmount: number
    discountAmount: number
  } {
    const { subTotal, totalDiscount, totalGST, totalAmount } = this.calculateItemsGST(items)
    
    let additionalDiscountAmount = 0
    if (additionalDiscountType === 'percentage') {
      additionalDiscountAmount = (subTotal * additionalDiscount) / 100
    } else {
      additionalDiscountAmount = additionalDiscount
    }

    const totalDiscountAmount = totalDiscount + additionalDiscountAmount
    const taxableAmount = subTotal - totalDiscountAmount
    const finalGSTAmount = (taxableAmount * totalGST) / (subTotal - totalDiscount)
    const finalTotalAmount = taxableAmount + finalGSTAmount

    return {
      subTotal: this.roundToTwoDecimals(subTotal),
      itemDiscount: this.roundToTwoDecimals(totalDiscount),
      additionalDiscount: this.roundToTwoDecimals(additionalDiscountAmount),
      taxableAmount: this.roundToTwoDecimals(taxableAmount),
      gstAmount: this.roundToTwoDecimals(finalGSTAmount),
      totalAmount: this.roundToTwoDecimals(finalTotalAmount),
      discountAmount: this.roundToTwoDecimals(totalDiscountAmount)
    }
  }

  /**
   * Calculate HSN-wise GST summary
   */
  public calculateHSNSummary(items: BillItem[]): Array<{
    hsnCode: string
    taxableAmount: number
    gstAmount: number
    cgstAmount: number
    sgstAmount: number
    igstAmount: number
  }> {
    const hsnMap = new Map<string, {
      taxableAmount: number
      gstAmount: number
      cgstPercentage: number
    }>()

    // Group items by HSN code
    items.forEach(item => {
      const hsnCode = item.hsnCode || 'N/A'
      const existing = hsnMap.get(hsnCode) || {
        taxableAmount: 0,
        gstAmount: 0,
        cgstPercentage: item.gstPercentage
      }

      const calculation = this.calculateItemGST(
        item.quantity,
        item.rate,
        item.gstPercentage,
        item.discount
      )

      existing.taxableAmount += calculation.taxableAmount
      existing.gstAmount += calculation.gstAmount
      hsnMap.set(hsnCode, existing)
    })

    // Convert to array and calculate CGST/SGST
    return Array.from(hsnMap.entries()).map(([hsnCode, data]) => {
      const cgstAmount = data.gstAmount / 2
      const sgstAmount = data.gstAmount / 2

      return {
        hsnCode,
        taxableAmount: this.roundToTwoDecimals(data.taxableAmount),
        gstAmount: this.roundToTwoDecimals(data.gstAmount),
        cgstAmount: this.roundToTwoDecimals(cgstAmount),
        sgstAmount: this.roundToTwoDecimals(sgstAmount),
        igstAmount: 0 // IGST calculation would need customer state info
      }
    })
  }

  /**
   * Validate GST number format
   */
  public validateGSTNumber(gstNumber: string): boolean {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
    return gstRegex.test(gstNumber)
  }

  /**
   * Extract state code from GST number
   */
  public extractStateFromGST(gstNumber: string): string | null {
    if (!this.validateGSTNumber(gstNumber)) {
      return null
    }
    return gstNumber.substring(0, 2)
  }

  /**
   * Get state name from state code
   */
  public getStateName(stateCode: string): string {
    const stateMap: { [key: string]: string } = {
      '01': 'Jammu & Kashmir',
      '02': 'Himachal Pradesh',
      '03': 'Punjab',
      '04': 'Chandigarh',
      '05': 'Uttarakhand',
      '06': 'Haryana',
      '07': 'Delhi',
      '08': 'Rajasthan',
      '09': 'Uttar Pradesh',
      '10': 'Bihar',
      '11': 'Sikkim',
      '12': 'Arunachal Pradesh',
      '13': 'Nagaland',
      '14': 'Manipur',
      '15': 'Mizoram',
      '16': 'Tripura',
      '17': 'Meghalaya',
      '18': 'Assam',
      '19': 'West Bengal',
      '20': 'Jharkhand',
      '21': 'Odisha',
      '22': 'Chhattisgarh',
      '23': 'Madhya Pradesh',
      '24': 'Gujarat',
      '25': 'Daman & Diu',
      '26': 'Dadra & Nagar Haveli',
      '27': 'Maharashtra',
      '28': 'Andhra Pradesh',
      '29': 'Karnataka',
      '30': 'Goa',
      '31': 'Lakshadweep',
      '32': 'Kerala',
      '33': 'Tamil Nadu',
      '34': 'Puducherry',
      '35': 'Andaman & Nicobar Islands',
      '36': 'Telangana',
      '37': 'Andhra Pradesh (New)'
    }

    return stateMap[stateCode] || 'Unknown State'
  }

  /**
   * Round number to 2 decimal places
   */
  private roundToTwoDecimals(value: number): number {
    return Math.round(value * 100) / 100
  }

  /**
   * Format currency for display
   */
  public formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  /**
   * Calculate reverse GST (from total amount)
   */
  public calculateReverseGST(
    totalAmount: number,
    gstPercentage: number
  ): {
    taxableAmount: number
    gstAmount: number
  } {
    const taxableAmount = (totalAmount * 100) / (100 + gstPercentage)
    const gstAmount = totalAmount - taxableAmount

    return {
      taxableAmount: this.roundToTwoDecimals(taxableAmount),
      gstAmount: this.roundToTwoDecimals(gstAmount)
    }
  }
}
