import { format, formatDistance, formatRelative } from 'date-fns'
import { hi, mr } from 'date-fns/locale'

export class FormattingUtils {
  static formatCurrency(amount: number, currency: string = '₹'): string {
    return `${currency}${amount.toFixed(2)}`
  }

  static formatPercentage(value: number): string {
    return `${value.toFixed(2)}%`
  }

  static formatQuantity(quantity: number, unit: string): string {
    return `${quantity.toFixed(2)} ${unit}`
  }

  static formatDate(date: Date, formatString: string = 'dd/MM/yyyy'): string {
    return format(date, formatString)
  }

  static formatDateTime(date: Date, formatString: string = 'dd/MM/yyyy HH:mm'): string {
    return format(date, formatString)
  }

  static formatTime(date: Date, formatString: string = 'HH:mm'): string {
    return format(date, formatString)
  }

  static formatRelativeDate(date: Date): string {
    return formatRelative(date, new Date())
  }

  static formatDistanceFromNow(date: Date): string {
    return formatDistance(date, new Date(), { addSuffix: true })
  }

  static formatDateInHindi(date: Date): string {
    return format(date, 'dd/MM/yyyy', { locale: hi })
  }

  static formatDateInMarathi(date: Date): string {
    return format(date, 'dd/MM/yyyy', { locale: mr })
  }

  static formatGSTNumber(gstNumber: string): string {
    // Format: 12ABCDE1234F1Z5
    if (gstNumber.length !== 15) return gstNumber
    
    return `${gstNumber.slice(0, 2)}-${gstNumber.slice(2, 7)}-${gstNumber.slice(7, 11)}-${gstNumber.slice(11, 12)}-${gstNumber.slice(12, 13)}-${gstNumber.slice(13, 14)}-${gstNumber.slice(14)}`
  }

  static formatPANNumber(panNumber: string): string {
    // Format: ABCDE1234F
    if (panNumber.length !== 10) return panNumber
    
    return `${panNumber.slice(0, 5)}-${panNumber.slice(5, 9)}-${panNumber.slice(9)}`
  }

  static formatMobileNumber(mobile: string): string {
    // Format: 98765 43210
    if (mobile.length !== 10) return mobile
    
    return `${mobile.slice(0, 5)} ${mobile.slice(5)}`
  }

  static formatAddress(address: string): string {
    return address
      .split(',')
      .map(part => part.trim())
      .filter(part => part.length > 0)
      .join(', ')
  }

  static formatName(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  static formatCompanyName(companyName: string): string {
    return companyName.toUpperCase()
  }

  static formatInvoiceNumber(invoiceNumber: string): string {
    // Format: INV-2024-001
    return `INV-${invoiceNumber}`
  }

  static formatBillNumber(billNumber: string, billType: 'KACHHA' | 'PAKKA'): string {
    const prefix = billType === 'PAKKA' ? 'GST' : 'BILL'
    return `${prefix}-${billNumber}`
  }

  static formatHSNCode(hsnCode: string): string {
    // Ensure HSN code is properly formatted
    return hsnCode.padStart(8, '0')
  }

  static formatBarcode(barcode: string): string {
    // Format barcode with proper spacing
    if (barcode.length === 13) {
      return `${barcode.slice(0, 1)} ${barcode.slice(1, 7)} ${barcode.slice(7, 12)} ${barcode.slice(12)}`
    }
    return barcode
  }

  static formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 Bytes'
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  static formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    
    if (hours === 0) return `${mins}m`
    if (mins === 0) return `${hours}h`
    return `${hours}h ${mins}m`
  }

  static formatPhoneNumber(phone: string): string {
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '')
    
    if (digits.length === 10) {
      return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
    } else if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits.slice(0, 2)} ${digits.slice(2, 7)} ${digits.slice(7)}`
    }
    
    return phone
  }

  static formatBankAccountNumber(accountNumber: string): string {
    // Mask middle digits for security
    if (accountNumber.length < 8) return accountNumber
    
    const visible = 4
    const masked = accountNumber.length - (visible * 2)
    const mask = '*'.repeat(masked)
    
    return `${accountNumber.slice(0, visible)}${mask}${accountNumber.slice(-visible)}`
  }

  static formatIFSCCode(ifscCode: string): string {
    return ifscCode.toUpperCase()
  }

  static formatUPIId(upiId: string): string {
    return upiId.toLowerCase()
  }
}
