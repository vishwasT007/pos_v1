export interface GSTSettings {
  businessName: string
  gstin: string
  address: string
  stateCode: string
  contact: string
  pesticideLicenseNo: string
  pesticideLicenseValidity: string
  fertilizerLicenseNo: string
  fertilizerLicenseValidity: string
  invoicePrefix: string
  enableGST: boolean
}

export interface TaxBreakup {
  taxableValue: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  totalAmount: number
}

export interface InvoiceTaxSummary {
  subtotal: number
  totalCGST: number
  totalSGST: number
  totalIGST: number
  grandTotal: number
}

// Get GST settings from localStorage
export const getGSTSettings = (): GSTSettings => {
  const saved = localStorage.getItem('krushi-kendra-settings')
  if (saved) {
    return JSON.parse(saved)
  }
  return {
    businessName: '',
    gstin: '',
    address: '',
    stateCode: '',
    contact: '',
    pesticideLicenseNo: '',
    pesticideLicenseValidity: '',
    fertilizerLicenseNo: '',
    fertilizerLicenseValidity: '',
    invoicePrefix: 'INV/2025/',
    enableGST: true
  }
}

// Calculate GST for a line item
export const calculateLineItemGST = (
  quantity: number,
  unitPrice: number,
  gstRate: number,
  shopStateCode: string,
  customerStateCode: string
): TaxBreakup => {
  const taxableValue = quantity * unitPrice
  const gstAmount = (taxableValue * gstRate) / 100
  
  // Check if intra-state or inter-state
  const isIntraState = shopStateCode === customerStateCode
  
  if (isIntraState) {
    // CGST + SGST (50% each)
    const cgstAmount = gstAmount / 2
    const sgstAmount = gstAmount / 2
    return {
      taxableValue,
      cgstAmount,
      sgstAmount,
      igstAmount: 0,
      totalAmount: taxableValue + gstAmount
    }
  } else {
    // IGST (100%)
    return {
      taxableValue,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: gstAmount,
      totalAmount: taxableValue + gstAmount
    }
  }
}

// Calculate invoice tax summary
export const calculateInvoiceTaxSummary = (
  items: Array<{
    quantity: number
    unitPrice: number
    gstRate: number
  }>,
  shopStateCode: string,
  customerStateCode: string
): InvoiceTaxSummary => {
  let subtotal = 0
  let totalCGST = 0
  let totalSGST = 0
  let totalIGST = 0
  
  items.forEach(item => {
    const taxBreakup = calculateLineItemGST(
      item.quantity,
      item.unitPrice,
      item.gstRate,
      shopStateCode,
      customerStateCode
    )
    
    subtotal += taxBreakup.taxableValue
    totalCGST += taxBreakup.cgstAmount
    totalSGST += taxBreakup.sgstAmount
    totalIGST += taxBreakup.igstAmount
  })
  
  return {
    subtotal,
    totalCGST,
    totalSGST,
    totalIGST,
    grandTotal: subtotal + totalCGST + totalSGST + totalIGST
  }
}

// Get state name from state code
export const getStateName = (stateCode: string): string => {
  const states: Record<string, string> = {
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
  return states[stateCode] || 'Unknown State'
}

// Check if product category requires poison warning
export const requiresPoisonWarning = (category: string): boolean => {
  const poisonCategories = ['pesticides', 'insecticides', 'herbicides', 'fungicides']
  return poisonCategories.includes(category.toLowerCase())
}

// Check if product category requires agricultural use warning
export const requiresAgriculturalWarning = (category: string): boolean => {
  const agriculturalCategories = ['fertilizers', 'pesticides', 'seeds', 'equipment']
  return agriculturalCategories.includes(category.toLowerCase())
}

// Generate invoice number with prefix
export const generateInvoiceNumber = (prefix: string, sequence: number): string => {
  return `${prefix}${String(sequence).padStart(3, '0')}`
}

// Format GSTIN for display
export const formatGSTIN = (gstin: string): string => {
  if (!gstin) return ''
  // Format: 22AAAAA0000A1Z5
  return gstin.toUpperCase()
}

// Validate GSTIN format
export const isValidGSTIN = (gstin: string): boolean => {
  if (!gstin) return false
  // Basic validation: 15 characters, alphanumeric
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
  return gstinRegex.test(gstin.toUpperCase())
}
