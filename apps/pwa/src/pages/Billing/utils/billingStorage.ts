import { openDB } from 'idb'
import type { Invoice } from '../types/billing.types'

const DB_NAME = 'krushi-kendra-billing'
const DB_VERSION = 1
const INVOICE_STORE = 'invoices'

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(INVOICE_STORE)) {
        db.createObjectStore(INVOICE_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function getAllInvoices(): Promise<Invoice[]> {
  const db = await getDB()
  return db.getAll(INVOICE_STORE)
}

export async function addInvoice(invoice: Invoice): Promise<void> {
  const db = await getDB()
  await db.put(INVOICE_STORE, invoice)
}

export async function updateInvoice(invoice: Invoice): Promise<void> {
  const db = await getDB()
  await db.put(INVOICE_STORE, invoice)
}

export async function deleteInvoice(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(INVOICE_STORE, id)
}


