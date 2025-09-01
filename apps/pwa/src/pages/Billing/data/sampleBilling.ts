import { Customer, Product, Invoice, InvoiceItem, InvoiceStats } from '../types/billing.types'

export const sampleCustomers: Customer[] = [
  {
    id: 'CUST001',
    name: 'Rajesh Kumar',
    phone: '+91-9876543210',
    email: 'rajesh.kumar@email.com',
    address: '123, Main Street, Nashik, Maharashtra - 422001',
    gstin: '27AABCR1234Z1Z5',
    customerType: 'wholesale',
    outstandingAmount: 15000,
    creditLimit: 50000,
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'CUST002',
    name: 'Priya Sharma',
    phone: '+91-8765432109',
    email: 'priya.sharma@email.com',
    address: '456, Farm Road, Pune, Maharashtra - 411001',
    gstin: '27AABCS5678Z2Z6',
    customerType: 'farmer',
    outstandingAmount: 5000,
    creditLimit: 25000,
    isActive: true,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 'CUST003',
    name: 'Amit Patel',
    phone: '+91-7654321098',
    email: 'amit.patel@email.com',
    address: '789, Market Area, Mumbai, Maharashtra - 400001',
    gstin: '27AABCT9012Z3Z7',
    customerType: 'dealer',
    outstandingAmount: 25000,
    creditLimit: 100000,
    isActive: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  },
  {
    id: 'CUST004',
    name: 'Sunita Devi',
    phone: '+91-6543210987',
    email: 'sunita.devi@email.com',
    address: '321, Village Road, Aurangabad, Maharashtra - 431001',
    customerType: 'retail',
    outstandingAmount: 0,
    creditLimit: 10000,
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 'CUST005',
    name: 'Vikram Singh',
    phone: '+91-5432109876',
    email: 'vikram.singh@email.com',
    address: '654, Industrial Area, Nagpur, Maharashtra - 440001',
    gstin: '27AABCU3456Z4Z8',
    customerType: 'wholesale',
    outstandingAmount: 35000,
    creditLimit: 75000,
    isActive: true,
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00:00Z'
  }
]

export const sampleProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Urea Fertilizer',
    hsnCode: '31021000',
    batchNumber: 'BATCH001',
    mrp: 300,
    sellingPrice: 280,
    costPrice: 250,
    stockQuantity: 1000,
    unit: 'kg',
    gstRate: 5,
    isActive: true
  },
  {
    id: 'PROD002',
    name: 'DAP Fertilizer',
    hsnCode: '31031000',
    batchNumber: 'BATCH002',
    mrp: 1400,
    sellingPrice: 1300,
    costPrice: 1200,
    stockQuantity: 500,
    unit: 'kg',
    gstRate: 5,
    isActive: true
  },
  {
    id: 'PROD003',
    name: 'NPK Complex',
    hsnCode: '31052000',
    batchNumber: 'BATCH003',
    mrp: 1200,
    sellingPrice: 1100,
    costPrice: 1000,
    stockQuantity: 750,
    unit: 'kg',
    gstRate: 5,
    isActive: true
  },
  {
    id: 'PROD004',
    name: 'Pesticide - Cypermethrin',
    hsnCode: '38089100',
    batchNumber: 'BATCH004',
    mrp: 450,
    sellingPrice: 420,
    costPrice: 380,
    stockQuantity: 200,
    unit: 'litre',
    gstRate: 18,
    isActive: true
  },
  {
    id: 'PROD005',
    name: 'Seeds - Wheat',
    hsnCode: '10019900',
    batchNumber: 'BATCH005',
    mrp: 80,
    sellingPrice: 75,
    costPrice: 65,
    stockQuantity: 2000,
    unit: 'kg',
    gstRate: 0,
    isActive: true
  }
]

const createInvoiceItem = (
  product: Product,
  quantity: number,
  discountPercentage: number = 0
): InvoiceItem => {
  const unitPrice = product.sellingPrice
  const subtotal = unitPrice * quantity
  const gstAmount = (subtotal * product.gstRate) / 100
  const discountAmount = (subtotal * discountPercentage) / 100
  const totalAmount = subtotal + gstAmount - discountAmount
  const finalAmount = totalAmount

  return {
    id: `ITEM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    productId: product.id,
    productName: product.name,
    hsnCode: product.hsnCode,
    batchNumber: product.batchNumber,
    quantity,
    unit: product.unit,
    costPrice: product.costPrice,
    sellingPrice: product.sellingPrice,
    unitPrice,
    gstRate: product.gstRate,
    gstAmount,
    totalAmount,
    discountPercentage,
    discountAmount,
    finalAmount
  }
}

const calculateInvoiceTotals = (items: InvoiceItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.sellingPrice), 0)
  const totalGst = items.reduce((sum, item) => sum + item.gstAmount, 0)
  const totalDiscount = items.reduce((sum, item) => sum + item.discountAmount, 0)
  const grandTotal = items.reduce((sum, item) => sum + item.finalAmount, 0)

  return { subtotal, totalGst, totalDiscount, grandTotal }
}

export const sampleInvoices: Invoice[] = [
  {
    id: 'INV001',
    invoiceNumber: 'INV-2024-001',
    customerId: 'CUST001',
    customerName: 'Rajesh Kumar',
    customerPhone: '+91-9876543210',
    customerAddress: '123, Main Street, Nashik, Maharashtra - 422001',
    customerGstin: '27AABCR1234Z1Z5',
    invoiceDate: '2024-01-15T10:00:00Z',
    dueDate: '2024-02-14T10:00:00Z',
    billType: 'gst',
    items: [
      createInvoiceItem(sampleProducts[0], 100, 5),
      createInvoiceItem(sampleProducts[1], 50, 0)
    ],
    subtotal: 0,
    gstAmount: 0, // ADDED: Missing property
    totalAmount: 0, // ADDED: Missing property
    totalGst: 0,
    totalDiscount: 0,
    grandTotal: 0,
    paymentStatus: 'pending',
    payments: [],
    totalPaid: 0,
    outstandingAmount: 0,
    advanceAmount: 0,
    status: 'sent',
    isActive: true,
    notes: 'Bulk order for wholesale customer',
    terms: '30 days credit',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'INV002',
    invoiceNumber: 'INV-2024-002',
    customerId: 'CUST002',
    customerName: 'Priya Sharma',
    customerPhone: '+91-8765432109',
    customerAddress: '456, Farm Road, Pune, Maharashtra - 411001',
    customerGstin: '27AABCS5678Z2Z6',
    invoiceDate: '2024-01-20T10:00:00Z',
    dueDate: '2024-01-20T10:00:00Z',
    billType: 'retail',
    items: [
      createInvoiceItem(sampleProducts[2], 25, 0),
      createInvoiceItem(sampleProducts[4], 100, 10)
    ],
    subtotal: 0,
    gstAmount: 0, // ADDED: Missing property
    totalAmount: 0, // ADDED: Missing property
    totalGst: 0,
    totalDiscount: 0,
    grandTotal: 0,
    paymentStatus: 'paid',
    payments: [],
    totalPaid: 0,
    outstandingAmount: 0,
    advanceAmount: 0,
    status: 'paid',
    isActive: true,
    notes: 'Farm supplies',
    terms: '',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 'INV003',
    invoiceNumber: 'INV-2024-003',
    customerId: 'CUST003',
    customerName: 'Amit Patel',
    customerPhone: '+91-7654321098',
    customerAddress: '789, Market Area, Mumbai, Maharashtra - 400001',
    customerGstin: '27AABCT9012Z3Z7',
    invoiceDate: '2024-01-25T10:00:00Z',
    dueDate: '2024-02-24T10:00:00Z',
    billType: 'gst',
    items: [
      createInvoiceItem(sampleProducts[0], 200, 8),
      createInvoiceItem(sampleProducts[1], 100, 5),
      createInvoiceItem(sampleProducts[3], 50, 0)
    ],
    subtotal: 0,
    gstAmount: 0, // ADDED: Missing property
    totalAmount: 0, // ADDED: Missing property
    totalGst: 0,
    totalDiscount: 0,
    grandTotal: 0,
    paymentStatus: 'partial',
    payments: [],
    totalPaid: 0,
    outstandingAmount: 0,
    advanceAmount: 0,
    status: 'partial',
    isActive: true,
    notes: 'Dealer order with special pricing',
    terms: '45 days credit',
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  }
]

// Calculate totals for sample invoices
sampleInvoices.forEach(invoice => {
  const totals = calculateInvoiceTotals(invoice.items)
  invoice.subtotal = totals.subtotal
  invoice.gstAmount = totals.totalGst // ADDED: Populate gstAmount
  invoice.totalAmount = totals.grandTotal // ADDED: Populate totalAmount
  invoice.totalGst = totals.totalGst
  invoice.totalDiscount = totals.totalDiscount
  invoice.grandTotal = totals.grandTotal
  
  // Set payment status based on status
  if (invoice.status === 'paid') {
    invoice.paymentStatus = 'paid'
    invoice.totalPaid = invoice.grandTotal
    invoice.outstandingAmount = 0
  } else if (invoice.status === 'partial') {
    invoice.paymentStatus = 'partial'
    invoice.totalPaid = invoice.grandTotal * 0.5 // Example: 50% paid
    invoice.outstandingAmount = invoice.grandTotal - invoice.totalPaid
  } else {
    invoice.paymentStatus = 'pending'
    invoice.totalPaid = 0
    invoice.outstandingAmount = invoice.grandTotal
  }
})

export const calculateBillingStats = (invoices: Invoice[]): InvoiceStats => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const totalInvoices = invoices.length
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0)
  const totalPaid = invoices.reduce((sum, inv) => sum + inv.totalPaid, 0)
  const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.outstandingAmount, 0)
  const totalAdvance = invoices.reduce((sum, inv) => sum + inv.advanceAmount, 0)

  const overdueInvoices = invoices.filter(inv => 
    inv.paymentStatus !== 'paid' && new Date(inv.dueDate) < today
  ).length
  const overdueAmount = invoices
    .filter(inv => inv.paymentStatus !== 'paid' && new Date(inv.dueDate) < today)
    .reduce((sum, inv) => sum + inv.outstandingAmount, 0)

  return {
    totalInvoices,
    totalAmount,
    totalPaid,
    totalOutstanding,
    totalAdvance,
    overdueInvoices,
    overdueAmount
  }
}

export const generateInvoiceNumber = (): string => {
  const year = new Date().getFullYear()
  const month = String(new Date().getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `INV-${year}-${month}-${random}`
}

// Add missing helper functions that the hook is trying to import
export const filterInvoices = (invoices: Invoice[], filters: any) => {
  // Simple filter implementation
  return invoices.filter(invoice => {
    if (filters.search && !invoice.customerName.toLowerCase().includes(filters.search.toLowerCase())) {
      return false
    }
    if (filters.customerId && invoice.customerId !== filters.customerId) {
      return false
    }
    if (filters.billType && invoice.billType !== filters.billType) {
      return false
    }
    if (filters.paymentStatus && invoice.paymentStatus !== filters.paymentStatus) {
      return false
    }
    return true
  })
}

export const paginateInvoices = (invoices: Invoice[], currentPage: number, itemsPerPage: number) => {
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedInvoices = invoices.slice(startIndex, endIndex)
  
  return {
    invoices: paginatedInvoices,
    paginationInfo: {
      currentPage,
      totalPages: Math.ceil(invoices.length / itemsPerPage),
      totalItems: invoices.length,
      itemsPerPage
    }
  }
}

export const validateBillingData = (data: any) => {
  const errors: string[] = []
  
  if (!data.customerId) errors.push('Customer is required')
  if (!data.invoiceDate) errors.push('Invoice date is required')
  if (!data.items || data.items.length === 0) errors.push('At least one item is required')
  
  return {
    isValid: errors.length === 0,
    errors
  }
}
