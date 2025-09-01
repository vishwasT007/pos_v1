import { Invoice, BillingItem, Payment, PaymentMethod, InvoiceStatus } from '../types/billing.types'

// Formatting utilities with error handling
export const formatCurrency = (amount: number): string => {
  try {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return '₹0.00'
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  } catch (error) {
    console.error('Error formatting currency:', error)
    return '₹0.00'
  }
}

export const formatDate = (dateString: string): string => {
  try {
    if (!dateString) return 'Invalid Date'
    
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return 'Invalid Date'
    
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (error) {
    console.error('Error formatting date:', error)
    return 'Invalid Date'
  }
}

export const formatDateTime = (dateString: string): string => {
  try {
    if (!dateString) return 'Invalid Date'
    
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return 'Invalid Date'
    
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    console.error('Error formatting date time:', error)
    return 'Invalid Date'
  }
}

// GST calculations with validation
export const calculateGSTAmount = (amount: number, gstRate: number): number => {
  try {
    if (typeof amount !== 'number' || typeof gstRate !== 'number') {
      return 0
    }
    if (amount < 0 || gstRate < 0) {
      return 0
    }
    return Math.round((amount * gstRate) / 100 * 100) / 100 // Round to 2 decimal places
  } catch (error) {
    console.error('Error calculating GST amount:', error)
    return 0
  }
}

export const calculateItemTotal = (item: BillingItem): number => {
  try {
    if (!item || typeof item.quantity !== 'number' || typeof item.sellingPrice !== 'number') {
      return 0
    }
    
    const subtotal = item.quantity * item.sellingPrice
    const gstAmount = calculateGSTAmount(subtotal, item.gstRate || 0)
    const discountAmount = item.discountAmount || 0
    
    return Math.max(0, subtotal + gstAmount - discountAmount)
  } catch (error) {
    console.error('Error calculating item total:', error)
    return 0
  }
}

export const calculateInvoiceTotals = (items: BillingItem[]) => {
  try {
    if (!Array.isArray(items)) {
      return { subtotal: 0, gstAmount: 0, total: 0 }
    }
    
    const subtotal = items.reduce((sum, item) => {
      if (item && typeof item.quantity === 'number' && typeof item.sellingPrice === 'number') {
        return sum + (item.quantity * item.sellingPrice)
      }
      return sum
    }, 0)
    
    const gstAmount = items.reduce((sum, item) => {
      if (item && typeof item.quantity === 'number' && typeof item.sellingPrice === 'number') {
        return sum + calculateGSTAmount(item.quantity * item.sellingPrice, item.gstRate || 0)
      }
      return sum
    }, 0)
    
    const total = subtotal + gstAmount
    
    return { 
      subtotal: Math.round(subtotal * 100) / 100, 
      gstAmount: Math.round(gstAmount * 100) / 100, 
      total: Math.round(total * 100) / 100 
    }
  } catch (error) {
    console.error('Error calculating invoice totals:', error)
    return { subtotal: 0, gstAmount: 0, total: 0 }
  }
}

// Payment calculations with validation
export const calculatePaymentTotals = (invoice: Invoice) => {
  try {
    if (!invoice || !Array.isArray(invoice.payments)) {
      return { totalPaid: 0, outstandingAmount: 0, advanceAmount: 0 }
    }
    
    const totalPaid = invoice.payments.reduce((sum, payment) => {
      if (payment && typeof payment.amount === 'number') {
        return sum + payment.amount
      }
      return sum
    }, 0)
    
    const outstandingAmount = Math.max(0, (invoice.totalAmount || 0) - totalPaid)
    const advanceAmount = Math.max(0, totalPaid - (invoice.totalAmount || 0))
    
    return {
      totalPaid: Math.round(totalPaid * 100) / 100,
      outstandingAmount: Math.round(outstandingAmount * 100) / 100,
      advanceAmount: Math.round(advanceAmount * 100) / 100
    }
  } catch (error) {
    console.error('Error calculating payment totals:', error)
    return { totalPaid: 0, outstandingAmount: 0, advanceAmount: 0 }
  }
}

export const calculateCustomerBalance = (invoices: Invoice[], customerId: string) => {
  try {
    if (!Array.isArray(invoices) || !customerId) {
      return { totalOutstanding: 0, totalAdvance: 0, netBalance: 0 }
    }
    
    const customerInvoices = invoices.filter(inv => inv.customerId === customerId)
    
    let totalOutstanding = 0
    let totalAdvance = 0
    
    customerInvoices.forEach(invoice => {
      const { outstandingAmount, advanceAmount } = calculatePaymentTotals(invoice)
      totalOutstanding += outstandingAmount
      totalAdvance += advanceAmount
    })
    
    return {
      totalOutstanding: Math.round(totalOutstanding * 100) / 100,
      totalAdvance: Math.round(totalAdvance * 100) / 100,
      netBalance: Math.round((totalOutstanding - totalAdvance) * 100) / 100
    }
  } catch (error) {
    console.error('Error calculating customer balance:', error)
    return { totalOutstanding: 0, totalAdvance: 0, netBalance: 0 }
  }
}

// Invoice status with improved logic
export const getInvoiceStatus = (invoice: Invoice): InvoiceStatus => {
  try {
    if (!invoice) return 'draft'
    
    if (invoice.status === 'draft') return 'draft'
    
    const { outstandingAmount } = calculatePaymentTotals(invoice)
    
    if (outstandingAmount === 0) return 'paid'
    if (outstandingAmount < (invoice.totalAmount || 0)) return 'partial'
    
    // Check if overdue
    if (invoice.dueDate) {
      const dueDate = new Date(invoice.dueDate)
      const today = new Date()
      if (dueDate < today && outstandingAmount > 0) return 'overdue'
    }
    
    return 'sent'
  } catch (error) {
    console.error('Error getting invoice status:', error)
    return 'draft'
  }
}

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'draft': return 'bg-gray-100 text-gray-800'
    case 'sent': return 'bg-blue-100 text-blue-800'
    case 'paid': return 'bg-green-100 text-green-800'
    case 'partial': return 'bg-yellow-100 text-yellow-800'
    case 'overdue': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getStatusText = (status: string): string => {
  switch (status) {
    case 'draft': return 'Draft'
    case 'sent': return 'Sent'
    case 'paid': return 'Paid'
    case 'partial': return 'Partial'
    case 'overdue': return 'Overdue'
    default: return 'Unknown'
  }
}

// Payment status colors with type safety
export const getPaymentStatusColor = (status: string): string => {
  switch (status) {
    case 'paid': return 'bg-green-100 text-green-800'
    case 'partial': return 'bg-yellow-100 text-yellow-800'
    case 'pending': return 'bg-blue-100 text-blue-800'
    case 'overdue': return 'bg-red-100 text-red-800'
    case 'cancelled': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getBillTypeColor = (billType: string): string => {
  switch (billType) {
    case 'gst': return 'bg-purple-100 text-purple-800'
    case 'retail': return 'bg-blue-100 text-blue-800'
    case 'tax': return 'bg-orange-100 text-orange-800'
    case 'proforma': return 'bg-indigo-100 text-indigo-800'
    case 'pakka': return 'bg-green-100 text-green-800'
    case 'kachha': return 'bg-yellow-100 text-yellow-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

// Payment processing with validation
export const processPayment = (
  invoiceId: string,
  amount: number,
  paymentMode: PaymentMethod,
  isAdvance: boolean = false,
  referenceNumber?: string,
  bankName?: string,
  remarks?: string
): Payment => {
  try {
    if (!invoiceId || typeof amount !== 'number' || amount <= 0) {
      throw new Error('Invalid payment data')
    }
    
    return {
      id: `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      invoiceId,
      amount: Math.round(amount * 100) / 100,
      paymentMode,
      paymentDate: new Date().toISOString(),
      referenceNumber: referenceNumber || undefined,
      bankName: bankName || undefined,
      remarks: remarks || undefined,
      isAdvance,
      createdAt: new Date().toISOString()
    }
  } catch (error) {
    console.error('Error processing payment:', error)
    throw error
  }
}

// Invoice generation with validation
export const generateInvoiceNumber = (): string => {
  try {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    
    return `INV-${year}${month}${day}-${random}`
  } catch (error) {
    console.error('Error generating invoice number:', error)
    return `INV-${Date.now()}`
  }
}

export const generateDueDate = (invoiceDate: string, paymentTerms: number): string => {
  try {
    if (!invoiceDate || typeof paymentTerms !== 'number' || paymentTerms < 0) {
      throw new Error('Invalid date or payment terms')
    }
    
    const date = new Date(invoiceDate)
    if (isNaN(date.getTime())) {
      throw new Error('Invalid invoice date')
    }
    
    date.setDate(date.getDate() + paymentTerms)
    return date.toISOString().split('T')[0]
  } catch (error) {
    console.error('Error generating due date:', error)
    const fallbackDate = new Date()
    fallbackDate.setDate(fallbackDate.getDate() + 30)
    return fallbackDate.toISOString().split('T')[0]
  }
}

// Validation with improved error messages
export const validateInvoiceData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []

  try {
    if (!data?.customerId?.trim()) {
      errors.push('Customer is required')
    }

    if (!data?.invoiceDate?.trim()) {
      errors.push('Invoice date is required')
    }

    if (!data?.dueDate?.trim()) {
      errors.push('Due date is required')
    }

    if (!data?.billType) {
      errors.push('Bill type is required')
    }

    if (!Array.isArray(data?.items) || data.items.length === 0) {
      errors.push('At least one item is required')
    }

    // Validate items
    if (Array.isArray(data.items)) {
      data.items.forEach((item: any, index: number) => {
        if (!item?.productId?.trim()) {
          errors.push(`Item ${index + 1}: Product is required`)
        }
        if (!item?.quantity || item.quantity <= 0) {
          errors.push(`Item ${index + 1}: Valid quantity is required`)
        }
        if (!item?.sellingPrice || item.sellingPrice <= 0) {
          errors.push(`Item ${index + 1}: Valid selling price is required`)
        }
        if (item.gstRate === undefined || item.gstRate < 0) {
          errors.push(`Item ${index + 1}: Valid GST rate is required`)
        }
      })
    }

    // Validate dates
    if (data.invoiceDate && data.dueDate) {
      const invoiceDate = new Date(data.invoiceDate)
      const dueDate = new Date(data.dueDate)
      
      if (isNaN(invoiceDate.getTime()) || isNaN(dueDate.getTime())) {
        errors.push('Invalid date format')
      } else if (dueDate < invoiceDate) {
        errors.push('Due date cannot be before invoice date')
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  } catch (error) {
    console.error('Error validating invoice data:', error)
    return {
      isValid: false,
      errors: ['Validation error occurred']
    }
  }
}

// Utility functions with error handling
export const getUniqueCustomers = (invoices: Invoice[]): string[] => {
  try {
    if (!Array.isArray(invoices)) return []
    return [...new Set(invoices.map(inv => inv.customerId).filter(Boolean))].sort()
  } catch (error) {
    console.error('Error getting unique customers:', error)
    return []
  }
}

export const getUniqueBillTypes = (invoices: Invoice[]): string[] => {
  try {
    if (!Array.isArray(invoices)) return []
    return [...new Set(invoices.map(inv => inv.billType).filter(Boolean))].sort()
  } catch (error) {
    console.error('Error getting unique bill types:', error)
    return []
  }
}

export const filterInvoicesByDateRange = (invoices: Invoice[], startDate: string, endDate: string): Invoice[] => {
  try {
    if (!Array.isArray(invoices) || !startDate || !endDate) return []
    
    const start = new Date(startDate)
    const end = new Date(endDate)
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('Invalid date range')
    }
    
    return invoices.filter(invoice => {
      if (!invoice.invoiceDate) return false
      const invoiceDate = new Date(invoice.invoiceDate)
      return invoiceDate >= start && invoiceDate <= end
    })
  } catch (error) {
    console.error('Error filtering invoices by date range:', error)
    return []
  }
}

// New utility functions for better data handling
export const calculateInvoiceAge = (invoiceDate: string): number => {
  try {
    if (!invoiceDate) return 0
    
    const date = new Date(invoiceDate)
    if (isNaN(date.getTime())) return 0
    
    const today = new Date()
    const diffTime = today.getTime() - date.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  } catch (error) {
    console.error('Error calculating invoice age:', error)
    return 0
  }
}

export const isInvoiceOverdue = (invoice: Invoice): boolean => {
  try {
    if (!invoice || invoice.paymentStatus === 'paid') return false
    
    const dueDate = new Date(invoice.dueDate)
    if (isNaN(dueDate.getTime())) return false
    
    const today = new Date()
    return dueDate < today
  } catch (error) {
    console.error('Error checking if invoice is overdue:', error)
    return false
  }
}

export const getInvoicePriority = (invoice: Invoice): 'high' | 'medium' | 'low' => {
  try {
    if (isInvoiceOverdue(invoice)) return 'high'
    
    const dueDate = new Date(invoice.dueDate)
    const today = new Date()
    const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysUntilDue <= 3) return 'high'
    if (daysUntilDue <= 7) return 'medium'
    return 'low'
  } catch (error) {
    console.error('Error getting invoice priority:', error)
    return 'low'
  }
}
