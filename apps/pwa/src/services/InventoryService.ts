import { getAllBatches, addBatch } from '../pages/Products/utils/productStorage'
import type { ProductBatch } from '../pages/Products/types/product.types'

export interface Allocation {
  batch: ProductBatch
  quantity: number
}

function sortBatchesForFIFO(batches: ProductBatch[]): ProductBatch[] {
  return [...batches].sort((a, b) => {
    const aExp = a.expiryDate ? new Date(a.expiryDate).getTime() : Number.MAX_SAFE_INTEGER
    const bExp = b.expiryDate ? new Date(b.expiryDate).getTime() : Number.MAX_SAFE_INTEGER
    if (aExp !== bExp) return aExp - bExp
    const aCreated = new Date(a.createdAt || a.purchaseDate || 0).getTime()
    const bCreated = new Date(b.createdAt || b.purchaseDate || 0).getTime()
    return aCreated - bCreated
  })
}

export async function allocateForSale(
  productId: string,
  requestedQty: number,
  preferredBatchNumber?: string
): Promise<Allocation[]> {
  if (requestedQty <= 0) return []
  const batches = (await getAllBatches()) as ProductBatch[]
  let available = batches.filter(b => b.productId === productId && (b.stockQuantity || 0) > 0)

  // Preferred batch, if provided, should be tried first
  if (preferredBatchNumber) {
    const preferred = available.find(b => b.batchNumber === preferredBatchNumber)
    if (preferred) {
      available = [preferred, ...available.filter(b => b !== preferred)]
    }
  }

  available = sortBatchesForFIFO(available)

  const plan: Allocation[] = []
  let remaining = requestedQty
  for (const batch of available) {
    if (remaining <= 0) break
    const take = Math.min(batch.stockQuantity || 0, remaining)
    if (take > 0) {
      plan.push({ batch, quantity: take })
      remaining -= take
    }
  }
  if (remaining > 0) {
    throw new Error('Insufficient stock to fulfill the request')
  }
  return plan
}

export async function applySaleAllocations(plan: Allocation[]): Promise<void> {
  for (const { batch, quantity } of plan) {
    const newQty = Math.max(0, (batch.stockQuantity || 0) - quantity)
    await addBatch({ ...batch, stockQuantity: newQty, updatedAt: new Date().toISOString() })
  }
}

export async function returnToBatch(productId: string, batchNumber: string, quantity: number): Promise<void> {
  if (quantity <= 0) return
  const batches = (await getAllBatches()) as ProductBatch[]
  const target = batches.find(b => b.productId === productId && b.batchNumber === batchNumber)
  if (!target) throw new Error('Batch not found for return')
  const newQty = (target.stockQuantity || 0) + quantity
  await addBatch({ ...target, stockQuantity: newQty, updatedAt: new Date().toISOString() })
}

export async function deductForPurchaseReturn(productId: string, batchNumber: string, quantity: number): Promise<void> {
  if (quantity <= 0) return
  const batches = (await getAllBatches()) as ProductBatch[]
  const target = batches.find(b => b.productId === productId && b.batchNumber === batchNumber)
  if (!target) throw new Error('Batch not found for purchase return')
  const newQty = Math.max(0, (target.stockQuantity || 0) - quantity)
  await addBatch({ ...target, stockQuantity: newQty, updatedAt: new Date().toISOString() })
}


