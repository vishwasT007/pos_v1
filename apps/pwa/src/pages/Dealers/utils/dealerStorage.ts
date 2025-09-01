import { openDB } from 'idb'
import type { Dealer, DealerTransaction } from '../types/dealer.types'

const DB_NAME = 'krushi-kendra-dealers'
const DB_VERSION = 1
const DEALER_STORE = 'dealers'
const DEALER_TX_STORE = 'dealer_transactions'

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(DEALER_STORE)) {
        db.createObjectStore(DEALER_STORE, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(DEALER_TX_STORE)) {
        db.createObjectStore(DEALER_TX_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function getDealerById(id: string): Promise<Dealer | undefined> {
  const db = await getDB()
  return db.get(DEALER_STORE, id)
}

export async function addDealer(dealer: Dealer): Promise<void> {
  const db = await getDB()
  await db.put(DEALER_STORE, dealer)
}

export async function addDealerTransaction(tx: DealerTransaction): Promise<void> {
  const db = await getDB()
  await db.put(DEALER_TX_STORE, tx)
}

export async function getAllDealerTransactions(): Promise<DealerTransaction[]> {
  const db = await getDB()
  return db.getAll(DEALER_TX_STORE)
}


