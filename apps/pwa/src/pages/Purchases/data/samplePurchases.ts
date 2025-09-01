import { Purchase } from '../types/purchase.types'

export const samplePurchases: Purchase[] = [
  {
    id: 'purchase-1',
    purchaseNumber: 'PO-2024-001',
    dealerId: 'dealer-1',
    dealerName: 'Rajesh Kumar',
    dealerGstin: '27AABCK1234Z1Z5',
    purchaseDate: '2024-01-15',
    expectedDeliveryDate: '2024-01-25',
    deliveryDate: '2024-01-25',
    items: [
      {
        id: 'item-1',
        productId: 'prod-1',
        productName: 'Organic Fertilizer NPK 20-20-20',
        hsnCode: '3101',
        batchNumber: 'BATCH-001',
        quantity: 100,
        unit: 'kg',
        costPrice: 850,
        gstRate: 5,
        totalPrice: 89250,
        receivedQuantity: 100,
        pendingQuantity: 0
      },
      {
        id: 'item-2',
        productId: 'prod-2',
        productName: 'Hybrid Maize Seeds',
        hsnCode: '1005',
        batchNumber: 'BATCH-002',
        quantity: 50,
        unit: 'kg',
        costPrice: 1200,
        gstRate: 0,
        totalPrice: 60000,
        receivedQuantity: 50,
        pendingQuantity: 0
      }
    ],
    subtotal: 145000,
    gstAmount: 4462.5,
    transportationCost: 2000,
    totalAmount: 151462.5,
    payments: [
      {
        id: 'payment-1',
        purchaseId: 'purchase-1',
        amount: 100000,
        paymentMode: 'bank_transfer',
        paymentDate: '2024-01-20',
        referenceNumber: 'TXN-001',
        bankName: 'HDFC Bank',
        remarks: 'Partial payment',
        isAdvance: false,
        createdAt: '2024-01-20T10:00:00Z'
      }
    ],
    totalPaid: 100000,
    outstandingAmount: 51462.5,
    advanceAmount: 0,
    status: 'received',
    isActive: true,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-25T14:30:00Z'
  },
  {
    id: 'purchase-2',
    purchaseNumber: 'PO-2024-002',
    dealerId: 'dealer-2',
    dealerName: 'Priya Sharma',
    dealerGstin: '12ABCDS5678Y2Y6',
    purchaseDate: '2024-01-20',
    expectedDeliveryDate: '2024-02-05',
    items: [
      {
        id: 'item-3',
        productId: 'prod-3',
        productName: 'Pesticide - Cypermethrin',
        hsnCode: '3808',
        batchNumber: 'BATCH-003',
        quantity: 200,
        unit: 'liters',
        costPrice: 450,
        gstRate: 18,
        totalPrice: 106200,
        receivedQuantity: 0,
        pendingQuantity: 200
      }
    ],
    subtotal: 90000,
    gstAmount: 16200,
    transportationCost: 1500,
    totalAmount: 107700,
    payments: [],
    totalPaid: 0,
    outstandingAmount: 107700,
    advanceAmount: 0,
    status: 'pending',
    isActive: true,
    createdAt: '2024-01-20T11:00:00Z',
    updatedAt: '2024-01-20T11:00:00Z'
  },
  {
    id: 'purchase-3',
    purchaseNumber: 'PO-2024-003',
    dealerId: 'dealer-3',
    dealerName: 'Amit Patel',
    dealerGstin: '24EFGHP9012X3X7',
    purchaseDate: '2024-01-25',
    expectedDeliveryDate: '2024-01-30',
    deliveryDate: '2024-01-28',
    items: [
      {
        id: 'item-4',
        productId: 'prod-4',
        productName: 'Bio Pesticide - Neem Oil',
        hsnCode: '3808',
        batchNumber: 'BATCH-004',
        quantity: 150,
        unit: 'liters',
        costPrice: 320,
        gstRate: 5,
        totalPrice: 50400,
        receivedQuantity: 100,
        pendingQuantity: 50
      },
      {
        id: 'item-5',
        productId: 'prod-5',
        productName: 'Micronutrient Mix',
        hsnCode: '3104',
        batchNumber: 'BATCH-005',
        quantity: 80,
        unit: 'kg',
        costPrice: 280,
        gstRate: 12,
        totalPrice: 25088,
        receivedQuantity: 80,
        pendingQuantity: 0
      }
    ],
    subtotal: 75488,
    gstAmount: 7548.8,
    transportationCost: 1200,
    totalAmount: 84236.8,
    payments: [
      {
        id: 'payment-2',
        purchaseId: 'purchase-3',
        amount: 50000,
        paymentMode: 'cash',
        paymentDate: '2024-01-26',
        remarks: 'Partial payment',
        isAdvance: false,
        createdAt: '2024-01-26T10:00:00Z'
      }
    ],
    totalPaid: 50000,
    outstandingAmount: 34236.8,
    advanceAmount: 0,
    status: 'partial',
    isActive: true,
    createdAt: '2024-01-25T12:00:00Z',
    updatedAt: '2024-01-28T15:00:00Z'
  },
  {
    id: 'purchase-4',
    purchaseNumber: 'PO-2024-004',
    dealerId: 'dealer-1',
    dealerName: 'Rajesh Kumar',
    dealerGstin: '27AABCK1234Z1Z5',
    purchaseDate: '2024-02-01',
    expectedDeliveryDate: '2024-02-10',
    items: [
      {
        id: 'item-6',
        productId: 'prod-6',
        productName: 'Irrigation Drip Lines',
        hsnCode: '3917',
        batchNumber: 'BATCH-006',
        quantity: 1000,
        unit: 'meters',
        costPrice: 25,
        gstRate: 18,
        totalPrice: 29500,
        receivedQuantity: 0,
        pendingQuantity: 1000
      }
    ],
    subtotal: 25000,
    gstAmount: 4500,
    transportationCost: 800,
    totalAmount: 30300,
    payments: [
      {
        id: 'payment-3',
        purchaseId: 'purchase-4',
        amount: 35000,
        paymentMode: 'upi',
        paymentDate: '2024-02-01',
        referenceNumber: 'UPI-001',
        remarks: 'Advance payment',
        isAdvance: true,
        createdAt: '2024-02-01T09:00:00Z'
      }
    ],
    totalPaid: 35000,
    outstandingAmount: 0,
    advanceAmount: 4700,
    status: 'pending',
    isActive: true,
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-01T09:00:00Z'
  },
  {
    id: 'purchase-5',
    purchaseNumber: 'PO-2024-005',
    dealerId: 'dealer-2',
    dealerName: 'Priya Sharma',
    dealerGstin: '12ABCDS5678Y2Y6',
    purchaseDate: '2024-02-05',
    expectedDeliveryDate: '2024-02-15',
    items: [
      {
        id: 'item-7',
        productId: 'prod-7',
        productName: 'Garden Tools Set',
        hsnCode: '8201',
        batchNumber: 'BATCH-007',
        quantity: 50,
        unit: 'sets',
        costPrice: 1200,
        gstRate: 18,
        totalPrice: 70800,
        receivedQuantity: 0,
        pendingQuantity: 50
      }
    ],
    subtotal: 60000,
    gstAmount: 10800,
    transportationCost: 1000,
    totalAmount: 71800,
    payments: [],
    totalPaid: 0,
    outstandingAmount: 71800,
    advanceAmount: 0,
    status: 'pending',
    isActive: true,
    createdAt: '2024-02-05T10:00:00Z',
    updatedAt: '2024-02-05T10:00:00Z'
  }
]

// Helper function to calculate purchase totals
export const calculatePurchaseTotals = (purchases: Purchase[]) => {
  return purchases.map(purchase => {
    const subtotal = purchase.items.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0)
    const gstAmount = purchase.items.reduce((sum, item) => sum + (item.quantity * item.costPrice * item.gstRate / 100), 0)
    const totalAmount = subtotal + gstAmount + purchase.transportationCost
    
    const totalPaid = purchase.payments.reduce((sum, payment) => sum + payment.amount, 0)
    const outstandingAmount = totalAmount - totalPaid
    const advanceAmount = outstandingAmount < 0 ? Math.abs(outstandingAmount) : 0
    const finalOutstanding = outstandingAmount > 0 ? outstandingAmount : 0
    
    return {
      ...purchase,
      subtotal,
      gstAmount,
      totalAmount,
      totalPaid,
      outstandingAmount: finalOutstanding,
      advanceAmount
    }
  })
}

// Calculate purchase statistics
export const calculatePurchaseStats = (purchases: Purchase[]) => {
  const totalPurchases = purchases.length
  const totalAmount = purchases.reduce((sum, p) => sum + p.totalAmount, 0)
  const totalPaid = purchases.reduce((sum, p) => sum + p.totalPaid, 0)
  const totalOutstanding = purchases.reduce((sum, p) => sum + p.outstandingAmount, 0)
  const totalAdvance = purchases.reduce((sum, p) => sum + p.advanceAmount, 0)
  
  const pendingDeliveries = purchases.filter(p => p.status === 'pending').length
  const pendingAmount = purchases.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.totalAmount, 0)
  
  return {
    totalPurchases,
    totalAmount,
    totalPaid,
    totalOutstanding,
    totalAdvance,
    pendingDeliveries,
    pendingAmount
  }
}

// Get unique dealer IDs from purchases
export const getUniqueDealerIds = (purchases: Purchase[]) => {
  return Array.from(new Set(purchases.map(p => p.dealerId)))
}

// Get dealer names for display
export const getDealerNames = (purchases: Purchase[]) => {
  const dealerMap = new Map<string, string>()
  purchases.forEach(purchase => {
    if (!dealerMap.has(purchase.dealerId)) {
      dealerMap.set(purchase.dealerId, purchase.dealerName)
    }
  })
  return Array.from(dealerMap.entries()).map(([id, name]) => ({ id, name }))
}
