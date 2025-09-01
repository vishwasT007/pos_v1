import { GST_RATES, UNITS, PAYMENT_MODES, USER_ROLES, BILL_TYPES } from './constants'

export class ValidationUtils {
  static isValidGSTNumber(gstNumber: string): boolean {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
    return gstRegex.test(gstNumber)
  }

  static isValidPANNumber(panNumber: string): boolean {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
    return panRegex.test(panNumber)
  }

  static isValidMobileNumber(mobile: string): boolean {
    const mobileRegex = /^[6-9]\d{9}$/
    return mobileRegex.test(mobile)
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  static isValidGSTRate(rate: number): boolean {
    return Object.values(GST_RATES).includes(rate)
  }

  static isValidUnit(unit: string): boolean {
    return Object.values(UNITS).includes(unit as any)
  }

  static isValidPaymentMode(mode: string): boolean {
    return Object.values(PAYMENT_MODES).includes(mode as any)
  }

  static isValidUserRole(role: string): boolean {
    return Object.values(USER_ROLES).includes(role as any)
  }

  static isValidBillType(type: string): boolean {
    return Object.values(BILL_TYPES).includes(type as any)
  }

  static isValidHSNCode(hsn: string): boolean {
    // HSN codes are typically 4-8 digits
    const hsnRegex = /^\d{4,8}$/
    return hsnRegex.test(hsn)
  }

  static isValidBarcode(barcode: string): boolean {
    // Basic barcode validation (8-13 digits)
    const barcodeRegex = /^\d{8,13}$/
    return barcodeRegex.test(barcode)
  }

  static isValidAmount(amount: number): boolean {
    return amount >= 0 && amount <= 999999999.99
  }

  static isValidQuantity(quantity: number): boolean {
    return quantity > 0 && quantity <= 999999.99
  }

  static isValidPercentage(percentage: number): boolean {
    return percentage >= 0 && percentage <= 100
  }

  static isValidDate(date: Date): boolean {
    return date instanceof Date && !isNaN(date.getTime())
  }

  static isValidExpiryDate(expiryDate: Date): boolean {
    return this.isValidDate(expiryDate) && expiryDate > new Date()
  }

  static isLowStock(quantity: number, threshold: number = 10): boolean {
    return quantity <= threshold
  }

  static isExpiringSoon(expiryDate: Date, warningDays: number = 30): boolean {
    if (!this.isValidDate(expiryDate)) return false
    
    const today = new Date()
    const warningDate = new Date(today.getTime() + warningDays * 24 * 60 * 60 * 1000)
    
    return expiryDate <= warningDate
  }

  static validateRequired(value: any, fieldName: string): string | null {
    if (value === null || value === undefined || value === '') {
      return `${fieldName} is required`
    }
    return null
  }

  static validateMinLength(value: string, minLength: number, fieldName: string): string | null {
    if (value && value.length < minLength) {
      return `${fieldName} must be at least ${minLength} characters long`
    }
    return null
  }

  static validateMaxLength(value: string, maxLength: number, fieldName: string): string | null {
    if (value && value.length > maxLength) {
      return `${fieldName} must not exceed ${maxLength} characters`
    }
    return null
  }

  static validateRange(value: number, min: number, max: number, fieldName: string): string | null {
    if (value < min || value > max) {
      return `${fieldName} must be between ${min} and ${max}`
    }
    return null
  }
}
