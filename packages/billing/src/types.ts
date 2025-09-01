export interface BillItem {
  id: string
  productId: string
  productName: string
  batchId?: string
  batchNumber?: string
  quantity: number
  unit: string
  rate: number
  discount: number
  gstPercentage: number
  gstAmount: number
  total: number
}

export interface Bill {
  id: string
  invoiceNumber: string
  billDate: Date
  billType: BillType
  customerId?: string
  customerName?: string
  customerAddress?: string
  customerGST?: string
  items: BillItem[]
  subTotal: number
  discount: number
  gstAmount: number
  totalAmount: number
  paidAmount: number
  dueAmount: number
  paymentMode: PaymentMode
  notes?: string
  createdBy: string
  counterId?: string
}

export enum BillType {
  KACHHA = 'KACHHA',  // Informal bill
  PAKKA = 'PAKKA'     // GST compliant bill
}

export enum PaymentMode {
  CASH = 'CASH',
  CARD = 'CARD',
  UPI = 'UPI',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CHEQUE = 'CHEQUE'
}

export interface ShopInfo {
  name: string
  address: string
  city: string
  state: string
  pincode: string
  phone: string
  gstNumber?: string
  panNumber?: string
  logo?: string
}

export interface PrintOptions {
  printerWidth: number // in mm
  fontSize: 'small' | 'medium' | 'large'
  includeLogo: boolean
  includeQRCode: boolean
  includeBarcode: boolean
  copies: number
}

export interface GSTCalculation {
  taxableAmount: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  totalGST: number
  totalAmount: number
}

export interface InvoiceTemplate {
  id: string
  name: string
  type: BillType
  html: string
  css: string
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

export interface PrintResult {
  success: boolean
  filePath?: string
  error?: string
  printJobId?: string
}
