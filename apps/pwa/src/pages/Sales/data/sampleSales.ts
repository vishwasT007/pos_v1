import { Sale, SaleItem, Customer } from '../types/sales.types'

// Sample customers
export const sampleCustomers: Customer[] = [
  {
    id: 'cust-001',
    name: 'Rajesh Kumar',
    phone: '+91-98765-43210',
    email: 'rajesh.kumar@email.com',
    address: 'Village: Ramgarh, Post: Ramgarh, District: Jaipur',
    district: 'Jaipur',
    customerType: 'Farmer',
    gstNumber: '',
    isActive: true,
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'cust-002',
    name: 'Mahindra Agro Center',
    phone: '+91-87654-32109',
    email: 'info@mahindraagro.com',
    address: 'Shop No. 45, Main Market, Udaipur',
    district: 'Udaipur',
    customerType: 'Dealer',
    gstNumber: '08AABCM1234A1Z5',
    isActive: true,
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  },
  {
    id: 'cust-003',
    name: 'Priya Sharma',
    phone: '+91-76543-21098',
    email: 'priya.sharma@email.com',
    address: 'House No. 123, Street 5, Jodhpur',
    district: 'Jodhpur',
    customerType: 'Retail',
    gstNumber: '',
    isActive: true,
    createdAt: '2024-01-20',
    updatedAt: '2024-01-20'
  },
  {
    id: 'cust-004',
    name: 'Krishna Seeds Ltd',
    phone: '+91-65432-10987',
    email: 'sales@krishnaseeds.com',
    address: 'Industrial Area, Phase 2, Kota',
    district: 'Kota',
    customerType: 'Wholesale',
    gstNumber: '08AABFK5678B2Z9',
    isActive: true,
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05'
  }
]

// Sample sale items
const createSaleItem = (
  productId: string,
  productName: string,
  productCategory: string,
  productBrand: string,
  hsnCode: string,
  batchNumber: string,
  unit: string,
  quantity: number,
  mrp: number,
  sellingPrice: number,
  costPrice: number,
  discount: number,
  gstRate: number
): SaleItem => {
  const subtotal = sellingPrice * quantity
  const discountAmount = (discount / 100) * subtotal
  const taxableAmount = subtotal - discountAmount
  const gstAmount = (gstRate / 100) * taxableAmount
  
  // Split GST based on rate (assuming CGST and SGST for same state)
  const cgstAmount = gstRate <= 18 ? gstAmount / 2 : 0
  const sgstAmount = gstRate <= 18 ? gstAmount / 2 : 0
  const igstAmount = gstRate > 18 ? gstAmount : 0
  
  const totalAmount = taxableAmount + gstAmount

  return {
    id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    productId,
    productName,
    productCategory,
    productBrand,
    hsnCode,
    batchNumber,
    unit,
    quantity,
    mrp,
    sellingPrice,
    costPrice,
    discount,
    gstRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalAmount
  }
}

// Sample sales
export const sampleSales: Sale[] = [
  {
    id: 'sale-001',
    invoiceNumber: 'INV-2024-001',
    customerId: 'cust-001',
    customerName: 'Rajesh Kumar',
    customerPhone: '+91-98765-43210',
    customerType: 'Farmer',
    billType: 'Kachha',
    items: [
      createSaleItem(
        'prod-001',
        'Urea Fertilizer',
        'Fertilizers',
        'IFFCO',
        '31021000',
        'IFFCO-UR-2024-001',
        'Bags',
        5,
        300,
        280,
        250,
        5,
        5
      ),
      createSaleItem(
        'prod-002',
        'Wheat Seeds',
        'Seeds',
        'Mahyco',
        '10011100',
        'MAHYCO-WH-2024-001',
        'Bags',
        2,
        1200,
        1100,
        900,
        8,
        12
      )
    ],
    subtotal: 0,
    totalDiscount: 0,
    totalGST: 0,
    totalCGST: 0,
    totalSGST: 0,
    totalIGST: 0,
    grandTotal: 0,
    paymentMethod: 'Cash',
    paymentStatus: 'Completed',
    paidAmount: 0,
    dueAmount: 0,
    saleDate: '2024-01-25',
    notes: 'Farmer discount applied',
    createdBy: 'admin',
    createdAt: '2024-01-25T10:30:00Z',
    updatedAt: '2024-01-25T10:30:00Z'
  },
  {
    id: 'sale-002',
    invoiceNumber: 'INV-2024-002',
    customerId: 'cust-002',
    customerName: 'Mahindra Agro Center',
    customerPhone: '+91-87654-32109',
    customerType: 'Dealer',
    billType: 'Pakka',
    items: [
      createSaleItem(
        'prod-003',
        'Pesticide Spray',
        'Pesticides',
        'UPL',
        '38089100',
        'UPL-PS-2024-001',
        'Bottles',
        20,
        150,
        135,
        120,
        10,
        18
      ),
      createSaleItem(
        'prod-004',
        'Engine Oil',
        'Lubricants',
        'Castrol',
        '27101900',
        'CASTROL-EO-2024-001',
        'Liters',
        50,
        80,
        72,
        60,
        10,
        28
      )
    ],
    subtotal: 0,
    totalDiscount: 0,
    totalGST: 0,
    totalCGST: 0,
    totalSGST: 0,
    totalIGST: 0,
    grandTotal: 0,
    paymentMethod: 'Bank Transfer',
    paymentStatus: 'Completed',
    paidAmount: 0,
    dueAmount: 0,
    saleDate: '2024-01-24',
    notes: 'Bulk order discount',
    createdBy: 'admin',
    createdAt: '2024-01-24T14:15:00Z',
    updatedAt: '2024-01-24T14:15:00Z'
  },
  {
    id: 'sale-003',
    invoiceNumber: 'INV-2024-003',
    customerId: 'cust-003',
    customerName: 'Priya Sharma',
    customerPhone: '+91-76543-21098',
    customerType: 'Retail',
    billType: 'Kachha',
    items: [
      createSaleItem(
        'prod-005',
        'Garden Tools Set',
        'Tools',
        'Other',
        '82055900',
        'TOOLS-GS-2024-001',
        'Sets',
        1,
        800,
        750,
        600,
        6,
        12
      )
    ],
    subtotal: 0,
    totalDiscount: 0,
    totalGST: 0,
    totalCGST: 0,
    totalSGST: 0,
    totalIGST: 0,
    grandTotal: 0,
    paymentMethod: 'UPI',
    paymentStatus: 'Completed',
    paidAmount: 0,
    dueAmount: 0,
    saleDate: '2024-01-23',
    notes: '',
    createdBy: 'admin',
    createdAt: '2024-01-23T16:45:00Z',
    updatedAt: '2024-01-23T16:45:00Z'
  },
  {
    id: 'sale-004',
    invoiceNumber: 'INV-2024-004',
    customerId: 'cust-004',
    customerName: 'Krishna Seeds Ltd',
    customerPhone: '+91-65432-10987',
    customerType: 'Wholesale',
    billType: 'Pakka',
    items: [
      createSaleItem(
        'prod-006',
        'Cotton Seeds',
        'Seeds',
        'Bayer',
        '12072000',
        'BAYER-CS-2024-001',
        'Bags',
        100,
        2500,
        2200,
        1800,
        12,
        12
      ),
      createSaleItem(
        'prod-007',
        'Drip Irrigation Kit',
        'Irrigation',
        'Finolex',
        '84248100',
        'FINOLEX-DI-2024-001',
        'Sets',
        25,
        1200,
        1080,
        900,
        10,
        18
      )
    ],
    subtotal: 0,
    totalDiscount: 0,
    totalGST: 0,
    totalCGST: 0,
    totalSGST: 0,
    totalIGST: 0,
    grandTotal: 0,
    paymentMethod: 'Cheque',
    paymentStatus: 'Pending',
    paidAmount: 0,
    dueAmount: 0,
    saleDate: '2024-01-22',
    dueDate: '2024-02-22',
    notes: '30 days credit period',
    createdBy: 'admin',
    createdAt: '2024-01-22T11:20:00Z',
    updatedAt: '2024-01-22T11:20:00Z'
  }
]

// Calculate totals for all sales
export const calculateSaleTotals = (sales: Sale[]): Sale[] => {
  return sales.map(sale => {
    const subtotal = sale.items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0)
    const totalDiscount = sale.items.reduce((sum, item) => sum + ((item.discount / 100) * (item.sellingPrice * item.quantity)), 0)
    const totalGST = sale.items.reduce((sum, item) => sum + item.cgstAmount + item.sgstAmount + item.igstAmount, 0)
    const totalCGST = sale.items.reduce((sum, item) => sum + item.cgstAmount, 0)
    const totalSGST = sale.items.reduce((sum, item) => sum + item.sgstAmount, 0)
    const totalIGST = sale.items.reduce((sum, item) => sum + item.igstAmount, 0)
    const grandTotal = subtotal - totalDiscount + totalGST

    return {
      ...sale,
      subtotal,
      totalDiscount,
      totalGST,
      totalCGST,
      totalSGST,
      totalIGST,
      grandTotal,
      paidAmount: sale.paymentStatus === 'Completed' ? grandTotal : 0,
      dueAmount: sale.paymentStatus === 'Completed' ? 0 : grandTotal
    }
  })
}

// Constants
export const CUSTOMER_TYPES = ['Retail', 'Wholesale', 'Farmer', 'Dealer'] as const
export const BILL_TYPES = ['Pakka', 'Kachha'] as const
export const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Cheque'] as const
export const PAYMENT_STATUSES = ['Pending', 'Partial', 'Completed', 'Failed'] as const
export const GST_RATES = [0, 5, 12, 18, 28]
