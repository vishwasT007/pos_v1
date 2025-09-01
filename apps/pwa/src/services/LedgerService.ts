import { addCustomerTransaction, updateCustomer as persistCustomerUpdate, getCustomerById } from '../pages/Customers/utils/customerStorage'
import { addDealerTransaction, getDealerById } from '../pages/Dealers/utils/dealerStorage'

export async function postCustomerPayment(
  customerId: string,
  amount: number,
  mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit',
  referenceNumber: string,
  description: string
): Promise<void> {
  if (amount <= 0) return
  await addCustomerTransaction({
    id: `TXN-${Date.now()}`,
    customerId,
    transactionType: 'payment',
    referenceNumber,
    amount,
    description,
    transactionDate: new Date().toISOString(),
    paymentMode: mode
  } as any)
  const cust = await getCustomerById(customerId)
  if (cust) {
    const newOutstanding = Math.max(0, (cust.outstandingAmount || 0) - amount)
    await persistCustomerUpdate({ ...(cust as any), outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() })
  }
}

export async function postCustomerSale(
  customerId: string,
  amount: number,
  referenceNumber: string,
  mode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit'
): Promise<void> {
  await addCustomerTransaction({
    id: `TXN-${Date.now()}`,
    customerId,
    transactionType: 'sale',
    referenceNumber,
    amount,
    description: 'Invoice sale',
    transactionDate: new Date().toISOString(),
    paymentMode: mode
  } as any)
  const cust = await getCustomerById(customerId)
  if (cust && mode === 'credit') {
    const newOutstanding = (cust.outstandingAmount || 0) + amount
    await persistCustomerUpdate({ ...(cust as any), outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() })
  }
}

export async function postCustomerSalesReturn(
  customerId: string,
  refundAmount: number,
  referenceNumber: string
): Promise<void> {
  await addCustomerTransaction({
    id: `TXN-${Date.now()}`,
    customerId,
    transactionType: 'sale_return',
    referenceNumber,
    amount: refundAmount,
    description: 'Sales return',
    transactionDate: new Date().toISOString()
  } as any)
  const cust = await getCustomerById(customerId)
  if (cust) {
    const newOutstanding = Math.max(0, (cust.outstandingAmount || 0) - refundAmount)
    await persistCustomerUpdate({ ...(cust as any), outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() })
  }
}

export async function postDealerPurchase(
  dealerId: string,
  amount: number,
  referenceNumber: string,
  mode: 'cash' | 'bank_transfer' | 'cheque' | 'upi' | 'credit' = 'credit'
): Promise<void> {
  await addDealerTransaction({
    id: `DTX-${Date.now()}`,
    dealerId,
    transactionType: 'purchase',
    referenceNumber,
    amount,
    description: 'Purchase bill',
    transactionDate: new Date().toISOString(),
    paymentMode: mode,
    createdAt: new Date().toISOString()
  } as any)
}

export async function postDealerPayment(
  dealerId: string,
  amount: number,
  mode: 'cash' | 'bank_transfer' | 'cheque' | 'upi',
  referenceNumber: string,
  description: string
): Promise<void> {
  if (amount <= 0) return
  await addDealerTransaction({
    id: `DTX-${Date.now()}`,
    dealerId,
    transactionType: 'payment',
    referenceNumber,
    amount,
    description,
    transactionDate: new Date().toISOString(),
    paymentMode: mode,
    createdAt: new Date().toISOString()
  } as any)
}

export async function postDealerPurchaseReturn(
  dealerId: string,
  amount: number,
  referenceNumber: string
): Promise<void> {
  await addDealerTransaction({
    id: `DTX-${Date.now()}`,
    dealerId,
    transactionType: 'purchase_return',
    referenceNumber,
    amount,
    description: 'Purchase return',
    transactionDate: new Date().toISOString(),
    createdAt: new Date().toISOString()
  } as any)
}


