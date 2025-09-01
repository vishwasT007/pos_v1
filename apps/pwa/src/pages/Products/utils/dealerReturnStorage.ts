import { openDB } from 'idb'
import { DealerReturnData } from './productHelpers'

const DB_NAME = 'krushi-kendra-products'
const DB_VERSION = 2 // Increment version for new store
const DEALER_RETURN_STORE = 'dealer-returns'

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion) {
      // Existing stores
      if (!db.objectStoreNames.contains('products')) {
        db.createObjectStore('products', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('batches')) {
        db.createObjectStore('batches', { keyPath: 'id' })
      }
      
      // New dealer returns store
      if (newVersion >= 2 && !db.objectStoreNames.contains(DEALER_RETURN_STORE)) {
        db.createObjectStore(DEALER_RETURN_STORE, { keyPath: 'id' })
      }
    },
  })
}

export async function addDealerReturn(returnData: DealerReturnData) {
  const db = await getDB()
  await db.put(DEALER_RETURN_STORE, returnData)
}

export async function getAllDealerReturns(): Promise<DealerReturnData[]> {
  const db = await getDB()
  return db.getAll(DEALER_RETURN_STORE)
}

export async function getDealerReturnById(id: string): Promise<DealerReturnData | undefined> {
  const db = await getDB()
  return db.get(DEALER_RETURN_STORE, id)
}

export async function updateDealerReturn(id: string, updates: Partial<DealerReturnData>) {
  const db = await getDB()
  const existing = await db.get(DEALER_RETURN_STORE, id)
  if (existing) {
    const updated = { ...existing, ...updates }
    await db.put(DEALER_RETURN_STORE, updated)
  }
}

export async function deleteDealerReturn(id: string) {
  const db = await getDB()
  await db.delete(DEALER_RETURN_STORE, id)
}

export async function getDealerReturnsByDealer(dealerId: string): Promise<DealerReturnData[]> {
  const db = await getDB()
  const allReturns = await db.getAll(DEALER_RETURN_STORE)
  return allReturns.filter(ret => ret.dealerId === dealerId)
}

export async function getDealerReturnsByStatus(status: DealerReturnData['status']): Promise<DealerReturnData[]> {
  const db = await getDB()
  const allReturns = await db.getAll(DEALER_RETURN_STORE)
  return allReturns.filter(ret => ret.status === status)
}
