import { openDB } from 'idb'

const DB_NAME = 'krushi-kendra-billing'
const DB_VERSION = 2
const SALES_RETURN_STORE = 'sales_returns'

export interface SalesReturnItem {
  id: string
  invoiceId: string
  invoiceItemId: string
  productId: string
  productName: string
  batchNumber: string
  quantity: number
  unit: string
  unitPrice: number
  gstRate: number
  amount: number
}

export interface SalesReturn {
  id: string
  returnNumber: string
  invoiceId: string
  customerId: string
  customerName: string
  returnDate: string
  items: SalesReturnItem[]
  subtotal: number
  gstAmount: number
  totalAmount: number
  createdAt: string
}

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (!db.objectStoreNames.contains(SALES_RETURN_STORE)) {
        db.createObjectStore(SALES_RETURN_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function addSalesReturn(record: SalesReturn): Promise<void> {
  const db = await getDB()
  await db.put(SALES_RETURN_STORE, record)
}

export async function getAllSalesReturns(): Promise<SalesReturn[]> {
  const db = await getDB()
  return db.getAll(SALES_RETURN_STORE)
}


