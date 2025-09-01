export const APP_CONSTANTS = {
  APP_NAME: 'Krushi Kendra',
  VERSION: '1.0.0',
  COMPANY_NAME: 'Krushi Kendra Solutions',
  SUPPORT_EMAIL: 'support@krushikendra.com',
  WEBSITE: 'https://krushikendra.com'
}

export const GST_RATES = {
  NIL: 0,
  EXEMPT: 0,
  '0.25%': 0.25,
  '3%': 3,
  '5%': 5,
  '12%': 12,
  '18%': 18,
  '28%': 28
} as const

export const UNITS = {
  KG: 'kg',
  LITRE: 'litre',
  PACKET: 'packet',
  PIECE: 'piece',
  GRAM: 'gram',
  MILLILITRE: 'ml'
} as const

export const PAYMENT_MODES = {
  CASH: 'CASH',
  CARD: 'CARD',
  UPI: 'UPI',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CHEQUE: 'CHEQUE'
} as const

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  CASHIER: 'CASHIER'
} as const

export const BILL_TYPES = {
  KACHHA: 'KACHHA',
  PAKKA: 'PAKKA'
} as const

export const STOCK_ALERTS = {
  LOW_STOCK_THRESHOLD: 10,
  EXPIRY_WARNING_DAYS: 30
} as const
