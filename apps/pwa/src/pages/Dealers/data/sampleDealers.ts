import { Dealer, DealerFinancials, DealerTransaction } from '../types/dealer.types'

// Sample Dealers
export const sampleDealers: Dealer[] = [
  {
    id: 'DEALER001',
    name: 'IFFCO Dealers Association',
    companyName: 'IFFCO Dealers Association',
    gstin: '27AAAFI1234A1Z5',
    phone: '022-12345678',
    email: 'iffco@dealers.com',
    address: '123, IFFCO Building, Nariman Point',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400021',
    contactPerson: 'Rajesh Kumar',
    creditLimit: 1000000,
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 'DEALER002',
    name: 'Coromandel International Ltd',
    companyName: 'Coromandel International Ltd',
    gstin: '33AAACC1234A1Z6',
    phone: '044-12345678',
    email: 'coromandel@corp.com',
    address: '456, Coromandel House, Anna Salai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600002',
    contactPerson: 'Suresh Patel',
    creditLimit: 2000000,
    paymentTerms: 45,
    isActive: true,
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z'
  },
  {
    id: 'DEALER003',
    name: 'Zuari Agro Chemicals Ltd',
    companyName: 'Zuari Agro Chemicals Ltd',
    gstin: '30AAAZU1234A1Z7',
    phone: '0832-12345678',
    email: 'zuari@agro.com',
    address: '789, Zuari Complex, Panaji',
    city: 'Panaji',
    state: 'Goa',
    pincode: '403001',
    contactPerson: 'Amit Singh',
    creditLimit: 1500000,
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-01-25T10:00:00Z',
    updatedAt: '2024-01-25T10:00:00Z'
  },
  {
    id: 'DEALER004',
    name: 'Bayer CropScience Ltd',
    companyName: 'Bayer CropScience Ltd',
    gstin: '27AAABC1234A1Z8',
    phone: '022-87654321',
    email: 'bayer@cropscience.com',
    address: '321, Bayer Tower, Bandra Kurla Complex',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400051',
    contactPerson: 'Priya Sharma',
    creditLimit: 3000000,
    paymentTerms: 60,
    isActive: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 'DEALER005',
    name: 'Mahyco Seeds Ltd',
    companyName: 'Mahyco Seeds Ltd',
    gstin: '27AAAMH1234A1Z9',
    phone: '020-87654321',
    email: 'mahyco@seeds.com',
    address: '654, Mahyco House, Shivajinagar',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411005',
    contactPerson: 'Vikram Desai',
    creditLimit: 800000,
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00Z'
  }
]

// Sample Dealer Financials
export const sampleDealerFinancials: DealerFinancials[] = [
  {
    dealerId: 'DEALER001',
    outstandingAmount: 250000, // We owe them 2.5L
    advanceAmount: 100000, // We paid 1L in advance
    netBalance: -150000, // Negative means we owe them
    lastTransactionDate: '2024-02-15T10:00:00Z',
    lastPaymentDate: '2024-02-10T10:00:00Z'
  },
  {
    dealerId: 'DEALER002',
    outstandingAmount: 0, // No outstanding
    advanceAmount: 50000, // We paid 50K in advance
    netBalance: 50000, // Positive means we have credit
    lastTransactionDate: '2024-02-12T10:00:00Z',
    lastPaymentDate: '2024-02-12T10:00:00Z'
  },
  {
    dealerId: 'DEALER003',
    outstandingAmount: 180000, // We owe them 1.8L
    advanceAmount: 0, // No advance payment
    netBalance: -180000, // Negative means we owe them
    lastTransactionDate: '2024-02-14T10:00:00Z'
  },
  {
    dealerId: 'DEALER004',
    outstandingAmount: 0, // No outstanding
    advanceAmount: 0, // No advance payment
    netBalance: 0, // Square
    lastTransactionDate: '2024-02-13T10:00:00Z'
  },
  {
    dealerId: 'DEALER005',
    outstandingAmount: 75000, // We owe them 75K
    advanceAmount: 25000, // We paid 25K in advance
    netBalance: -50000, // Negative means we owe them
    lastTransactionDate: '2024-02-16T10:00:00Z',
    lastPaymentDate: '2024-02-15T10:00:00Z'
  }
]

// Sample Dealer Transactions
export const sampleDealerTransactions: DealerTransaction[] = [
  // DEALER001 Transactions
  {
    id: 'TRX001',
    dealerId: 'DEALER001',
    transactionType: 'purchase',
    referenceNumber: 'PO-2024-001',
    amount: 500000,
    description: 'Urea Fertilizer Purchase',
    transactionDate: '2024-02-01T10:00:00Z',
    createdAt: '2024-02-01T10:00:00Z'
  },
  {
    id: 'TRX002',
    dealerId: 'DEALER001',
    transactionType: 'payment',
    referenceNumber: 'PAY-2024-001',
    amount: 100000,
    description: 'Advance Payment for next order',
    transactionDate: '2024-02-10T10:00:00Z',
    paymentMode: 'bank_transfer',
    bankName: 'State Bank of India',
    createdAt: '2024-02-10T10:00:00Z'
  },
  {
    id: 'TRX003',
    dealerId: 'DEALER001',
    transactionType: 'purchase_return',
    referenceNumber: 'RET-2024-001',
    amount: 25000,
    description: 'Return of damaged Urea bags',
    transactionDate: '2024-02-15T10:00:00Z',
    createdAt: '2024-02-15T10:00:00Z'
  },
  
  // DEALER002 Transactions
  {
    id: 'TRX004',
    dealerId: 'DEALER002',
    transactionType: 'purchase',
    referenceNumber: 'PO-2024-002',
    amount: 300000,
    description: 'DAP Fertilizer Purchase',
    transactionDate: '2024-02-05T10:00:00Z',
    createdAt: '2024-02-05T10:00:00Z'
  },
  {
    id: 'TRX005',
    dealerId: 'DEALER002',
    transactionType: 'advance_payment',
    referenceNumber: 'ADV-2024-001',
    amount: 50000,
    description: 'Advance payment for future orders',
    transactionDate: '2024-02-12T10:00:00Z',
    paymentMode: 'cheque',
    chequeNumber: 'CHQ001234',
    bankName: 'HDFC Bank',
    createdAt: '2024-02-12T10:00:00Z'
  },
  
  // DEALER003 Transactions
  {
    id: 'TRX006',
    dealerId: 'DEALER003',
    transactionType: 'purchase',
    referenceNumber: 'PO-2024-003',
    amount: 200000,
    description: 'NPK Complex Purchase',
    transactionDate: '2024-02-08T10:00:00Z',
    createdAt: '2024-02-08T10:00:00Z'
  },
  
  // DEALER004 Transactions
  {
    id: 'TRX007',
    dealerId: 'DEALER004',
    transactionType: 'purchase',
    referenceNumber: 'PO-2024-004',
    amount: 150000,
    description: 'Pesticides Purchase',
    transactionDate: '2024-02-10T10:00:00Z',
    createdAt: '2024-02-10T10:00:00Z'
  },
  {
    id: 'TRX008',
    dealerId: 'DEALER004',
    transactionType: 'payment',
    referenceNumber: 'PAY-2024-002',
    amount: 150000,
    description: 'Full payment for pesticides',
    transactionDate: '2024-02-13T10:00:00Z',
    paymentMode: 'upi',
    remarks: 'UPI123456789',
    createdAt: '2024-02-13T10:00:00Z'
  },
  
  // DEALER005 Transactions
  {
    id: 'TRX009',
    dealerId: 'DEALER005',
    transactionType: 'purchase',
    referenceNumber: 'PO-2024-005',
    amount: 100000,
    description: 'Seeds Purchase',
    transactionDate: '2024-02-12T10:00:00Z',
    createdAt: '2024-02-12T10:00:00Z'
  },
  {
    id: 'TRX010',
    dealerId: 'DEALER005',
    transactionType: 'advance_payment',
    referenceNumber: 'ADV-2024-002',
    amount: 25000,
    description: 'Advance payment for seeds',
    transactionDate: '2024-02-15T10:00:00Z',
    paymentMode: 'cash',
    createdAt: '2024-02-15T10:00:00Z'
  }
]

// Helper function to get dealer with financials
export const getDealerWithFinancials = (dealerId: string) => {
  const dealer = sampleDealers.find(d => d.id === dealerId)
  const financials = sampleDealerFinancials.find(f => f.dealerId === dealerId)
  const transactions = sampleDealerTransactions.filter(t => t.dealerId === dealerId)
  
  return {
    ...dealer,
    financials,
    transactions
  }
}

// Helper function to calculate dealer statistics
export const calculateDealerStats = () => {
  const totalDealers = sampleDealers.length
  const activeDealers = sampleDealers.filter(d => d.isActive).length
  const totalOutstanding = sampleDealerFinancials.reduce((sum, f) => sum + f.outstandingAmount, 0)
  const totalAdvance = sampleDealerFinancials.reduce((sum, f) => sum + f.advanceAmount, 0)
  const dealersWithCredit = sampleDealerFinancials.filter(f => f.outstandingAmount > 0).length
  const dealersWithAdvance = sampleDealerFinancials.filter(f => f.advanceAmount > 0).length
  
  return {
    totalDealers,
    activeDealers,
    totalOutstanding,
    totalAdvance,
    dealersWithCredit,
    dealersWithAdvance
  }
}
