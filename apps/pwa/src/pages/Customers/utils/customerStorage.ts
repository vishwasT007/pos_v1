import { openDB } from 'idb'
import { Customer, CustomerTransaction } from '../types/customer.types'

const DB_NAME = 'krushi-kendra-customers'
const DB_VERSION = 1
const CUSTOMER_STORE = 'customers'
const TRANSACTION_STORE = 'customer_transactions'

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(CUSTOMER_STORE)) {
        db.createObjectStore(CUSTOMER_STORE, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(TRANSACTION_STORE)) {
        db.createObjectStore(TRANSACTION_STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function getAllCustomers(): Promise<Customer[]> {
  const db = await getDB()
  return db.getAll(CUSTOMER_STORE)
}

export async function addCustomer(customer: Customer): Promise<void> {
  const db = await getDB()
  await db.put(CUSTOMER_STORE, customer)
}

export async function updateCustomer(customer: Customer): Promise<void> {
  const db = await getDB()
  await db.put(CUSTOMER_STORE, customer)
}

export async function getCustomerById(id: string): Promise<Customer | undefined> {
  const db = await getDB()
  return db.get(CUSTOMER_STORE, id)
}

export async function addCustomerTransaction(txn: CustomerTransaction): Promise<void> {
  const db = await getDB()
  await db.put(TRANSACTION_STORE, txn)
}

export async function getAllCustomerTransactions(): Promise<CustomerTransaction[]> {
  const db = await getDB()
  return db.getAll(TRANSACTION_STORE)
}

