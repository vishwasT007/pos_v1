import { openDB } from 'idb'

const DB_NAME = 'krushi-kendra-finance'
const DB_VERSION = 1
const DAYBOOK_STORE = 'daybook'

export interface DaybookEntry {
  id: string
  date: string // yyyy-mm-dd
  mode: 'cash' | 'upi' | 'bank'
  type: 'inflow' | 'outflow'
  amount: number
  referenceType: string
  referenceId: string
  narration?: string
  createdAt: string
}

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(DAYBOOK_STORE)) {
        db.createObjectStore(DAYBOOK_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function addDaybookEntry(entry: DaybookEntry): Promise<void> {
  const db = await getDB()
  await db.put(DAYBOOK_STORE, entry)
}

export async function getDaybookByDate(date: string): Promise<DaybookEntry[]> {
  const db = await getDB()
  const all = await db.getAll(DAYBOOK_STORE)
  return all.filter(e => e.date === date)
}


