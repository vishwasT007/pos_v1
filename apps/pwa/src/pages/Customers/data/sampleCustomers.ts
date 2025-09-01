import { Customer, CustomerFinancials, CustomerTransaction } from '../types/customer.types'

// Sample Customers
export const sampleCustomers: Customer[] = [
  {
    id: 'CUST001',
    name: 'Rajesh Kumar',
    phone: '9876543210',
    email: 'rajesh.kumar@email.com',
    address: '123, Farmer Colony, Village Road',
    city: 'Nashik',
    state: 'Maharashtra',
    pincode: '422001',
    gstin: '27AAACR1234A1Z5',
    customerType: 'farmer',
    creditLimit: 50000,
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'CUST002',
    name: 'Suresh Patel',
    phone: '9876543211',
    email: 'suresh.patel@email.com',
    address: '456, Business Park, Main Street',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
    gstin: '27AAASP1234A1Z6',
    customerType: 'business',
    creditLimit: 200000,
    paymentTerms: 45,
    isActive: true,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 'CUST003',
    name: 'Amit Singh',
    phone: '9876543212',
    email: 'amit.singh@email.com',
    address: '789, Retail Market, Market Road',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    gstin: '27AAAAS1234A1Z7',
    customerType: 'retail',
    creditLimit: 25000,
    paymentTerms: 15,
    isActive: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  },
  {
    id: 'CUST004',
    name: 'Priya Sharma',
    phone: '9876543213',
    email: 'priya.sharma@email.com',
    address: '321, Wholesale Area, Industrial Road',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440001',
    gstin: '27AAAPS1234A1Z8',
    customerType: 'wholesale',
    creditLimit: 300000,
    paymentTerms: 60,
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 'CUST005',
    name: 'Vikram Desai',
    phone: '9876543214',
    email: 'vikram.desai@email.com',
    address: '654, Farm House, Rural Road',
    city: 'Aurangabad',
    state: 'Maharashtra',
    pincode: '431001',
    gstin: '27AAAVD1234A1Z9',
    customerType: 'farmer',
    creditLimit: 75000,
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00:00Z'
  }
]

// Sample Customer Financials
export const sampleCustomerFinancials: CustomerFinancials[] = [
  {
    customerId: 'CUST001',
    outstandingAmount: 15000, // Customer owes us 15K
    advanceAmount: 5000, // Customer paid 5K in advance
    netBalance: 10000, // Positive means customer owes us
    lastTransactionDate: '2024-02-15T10:00:00Z',
    lastPaymentDate: '2024-02-10T10:00:00Z'
  },
  {
    customerId: 'CUST002',
    outstandingAmount: 0, // No outstanding
    advanceAmount: 25000, // Customer paid 25K in advance
    netBalance: -25000, // Negative means we owe customer
    lastTransactionDate: '2024-02-12T10:00:00Z',
    lastPaymentDate: '2024-02-12T10:00:00Z'
  },
  {
    customerId: 'CUST003',
    outstandingAmount: 8000, // Customer owes us 8K
    advanceAmount: 0, // No advance payment
    netBalance: 8000, // Positive means customer owes us
    lastTransactionDate: '2024-02-14T10:00:00Z'
  },
  {
    customerId: 'CUST004',
    outstandingAmount: 0, // No outstanding
    advanceAmount: 0, // No advance payment
    netBalance: 0, // Square
    lastTransactionDate: '2024-02-13T10:00:00Z'
  },
  {
    customerId: 'CUST005',
    outstandingAmount: 35000, // Customer owes us 35K
    advanceAmount: 10000, // Customer paid 10K in advance
    netBalance: 25000, // Positive means customer owes us
    lastTransactionDate: '2024-02-16T10:00:00Z',
    lastPaymentDate: '2024-02-15T10:00:00Z'
  }
]

// Sample Customer Transactions
export const sampleCustomerTransactions: CustomerTransaction[] = [
  // CUST001 Transactions
  {
    id: 'TRX001',
    customerId: 'CUST001',
    transactionType: 'sale',
    referenceNumber: 'INV-2024-001',
    amount: 20000,
    description: 'Urea and DAP Fertilizer Sale',
    transactionDate: '2024-02-01T10:00:00Z'
  },
  {
    id: 'TRX002',
    customerId: 'CUST001',
    transactionType: 'payment',
    referenceNumber: 'PAY-2024-001',
    amount: 5000,
    description: 'Partial payment against invoice',
    transactionDate: '2024-02-10T10:00:00Z',
    paymentMode: 'cash'
  },
  {
    id: 'TRX003',
    customerId: 'CUST001',
    transactionType: 'advance_payment',
    referenceNumber: 'ADV-2024-001',
    amount: 5000,
    description: 'Advance payment for next order',
    transactionDate: '2024-02-15T10:00:00Z',
    paymentMode: 'upi',
    remarks: 'UPI987654321'
  },
  
  // CUST002 Transactions
  {
    id: 'TRX004',
    customerId: 'CUST002',
    transactionType: 'sale',
    referenceNumber: 'INV-2024-002',
    amount: 150000,
    description: 'Bulk Fertilizer Order',
    transactionDate: '2024-02-05T10:00:00Z'
  },
  {
    id: 'TRX005',
    customerId: 'CUST002',
    transactionType: 'advance_payment',
    referenceNumber: 'ADV-2024-002',
    amount: 25000,
    description: 'Advance payment for bulk order',
    transactionDate: '2024-02-12T10:00:00Z',
    paymentMode: 'cheque',
    chequeNumber: 'CHQ001234',
    bankName: 'HDFC Bank'
  },
  
  // CUST003 Transactions
  {
    id: 'TRX006',
    customerId: 'CUST003',
    transactionType: 'sale',
    referenceNumber: 'INV-2024-003',
    amount: 12000,
    description: 'Pesticides and Seeds Sale',
    transactionDate: '2024-02-08T10:00:00Z'
  },
  {
    id: 'TRX007',
    customerId: 'CUST003',
    transactionType: 'payment',
    referenceNumber: 'PAY-2024-002',
    amount: 4000,
    description: 'Partial payment',
    transactionDate: '2024-02-14T10:00:00Z',
    paymentMode: 'card'
  },
  
  // CUST004 Transactions
  {
    id: 'TRX008',
    customerId: 'CUST004',
    transactionType: 'sale',
    referenceNumber: 'INV-2024-004',
    amount: 250000,
    description: 'Wholesale Fertilizer Order',
    transactionDate: '2024-02-10T10:00:00Z'
  },
  {
    id: 'TRX009',
    customerId: 'CUST004',
    transactionType: 'payment',
    referenceNumber: 'PAY-2024-003',
    amount: 250000,
    description: 'Full payment for wholesale order',
    transactionDate: '2024-02-13T10:00:00Z',
    paymentMode: 'bank_transfer',
    bankName: 'State Bank of India'
  },
  
  // CUST005 Transactions
  {
    id: 'TRX010',
    customerId: 'CUST005',
    transactionType: 'sale',
    referenceNumber: 'INV-2024-005',
    amount: 45000,
    description: 'Fertilizer and Pesticides Sale',
    transactionDate: '2024-02-12T10:00:00Z'
  },
  {
    id: 'TRX011',
    customerId: 'CUST005',
    transactionType: 'advance_payment',
    referenceNumber: 'ADV-2024-003',
    amount: 10000,
    description: 'Advance payment',
    transactionDate: '2024-02-15T10:00:00Z',
    paymentMode: 'cash'
  }
]

// Helper function to get customer with financials
export const getCustomerWithFinancials = (customerId: string) => {
  const customer = sampleCustomers.find(c => c.id === customerId)
  const financials = sampleCustomerFinancials.find(f => f.customerId === customerId)
  const transactions = sampleCustomerTransactions.filter(t => t.customerId === customerId)
  
  if (!customer) return null
  
  // Calculate backward compatibility properties
  const totalPurchases = transactions.filter(t => t.transactionType === 'sale').length
  const totalAmount = transactions.filter(t => t.transactionType === 'sale').reduce((sum, t) => sum + t.amount, 0)
  const outstandingAmount = financials?.outstandingAmount || 0
  const lastPurchaseDate = transactions
    .filter(t => t.transactionType === 'sale')
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())[0]?.transactionDate
  
  return {
    ...customer,
    // Backward compatibility properties
    village: customer.city,
    district: customer.city,
    gstNumber: customer.gstin,
    totalPurchases,
    totalAmount,
    outstandingAmount,
    lastPurchaseDate,
    financials,
    transactions
  }
}

// Helper function to get all customers with backward compatibility properties
export const getAllCustomersWithCompatibility = () => {
  return sampleCustomers.map(customer => {
    const financials = sampleCustomerFinancials.find(f => f.customerId === customer.id)
    const transactions = sampleCustomerTransactions.filter(t => t.customerId === customer.id)
    
    // Calculate backward compatibility properties
    const totalPurchases = transactions.filter(t => t.transactionType === 'sale').length
    const totalAmount = transactions.filter(t => t.transactionType === 'sale').reduce((sum, t) => sum + t.amount, 0)
    const outstandingAmount = financials?.outstandingAmount || 0
    const lastPurchaseDate = transactions
      .filter(t => t.transactionType === 'sale')
      .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())[0]?.transactionDate
    
    return {
      ...customer,
      // Backward compatibility properties
      village: customer.city,
      district: customer.city,
      gstNumber: customer.gstin,
      totalPurchases,
      totalAmount,
      outstandingAmount,
      lastPurchaseDate
    }
  })
}

// Helper function to calculate customer statistics
export const calculateCustomerStats = () => {
  const totalCustomers = sampleCustomers.length
  const activeCustomers = sampleCustomers.filter(c => c.isActive).length
  const totalOutstanding = sampleCustomerFinancials.reduce((sum, f) => sum + f.outstandingAmount, 0)
  const totalAdvance = sampleCustomerFinancials.reduce((sum, f) => sum + f.advanceAmount, 0)
  const customersWithCredit = sampleCustomerFinancials.filter(f => f.outstandingAmount > 0).length
  const customersWithAdvance = sampleCustomerFinancials.filter(f => f.advanceAmount > 0).length
  
  return {
    totalCustomers,
    activeCustomers,
    totalOutstanding,
    totalAdvance,
    customersWithCredit,
    customersWithAdvance
  }
}
