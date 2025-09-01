import { openDB } from 'idb'

const DB_NAME = 'krushi-kendra-purchases'
const DB_VERSION = 2
const PURCHASE_RETURN_STORE = 'purchase_returns'

export interface PurchaseReturnItem {
  id: string
  purchaseId: string
  purchaseItemId: string
  productId: string
  productName: string
  batchNumber: string
  quantity: number
  unit: string
  unitCost: number
  gstRate: number
  amount: number
}

export interface PurchaseReturn {
  id: string
  returnNumber: string
  purchaseId: string
  dealerId: string
  dealerName: string
  returnDate: string
  items: PurchaseReturnItem[]
  subtotal: number
  gstAmount: number
  totalAmount: number
  createdAt: string
}

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(PURCHASE_RETURN_STORE)) {
        db.createObjectStore(PURCHASE_RETURN_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function addPurchaseReturn(record: PurchaseReturn): Promise<void> {
  const db = await getDB()
  await db.put(PURCHASE_RETURN_STORE, record)
}

export async function getAllPurchaseReturns(): Promise<PurchaseReturn[]> {
  const db = await getDB()
  return db.getAll(PURCHASE_RETURN_STORE)
}


