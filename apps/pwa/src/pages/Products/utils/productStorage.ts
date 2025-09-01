import { openDB } from 'idb';

const DB_NAME = 'krushi-kendra-products';
const DB_VERSION = 1;
const PRODUCT_STORE = 'products';
const BATCH_STORE = 'batches';

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(PRODUCT_STORE)) {
        db.createObjectStore(PRODUCT_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BATCH_STORE)) {
        db.createObjectStore(BATCH_STORE, { keyPath: 'id' });
      }
    },
  });
}

export async function getAllProducts() {
  const db = await getDB();
  return db.getAll(PRODUCT_STORE);
}

export async function addProduct(product: any) {
  const db = await getDB();
  await db.put(PRODUCT_STORE, product);
}

export async function deleteProduct(productId: string) {
  const db = await getDB();
  await db.delete(PRODUCT_STORE, productId);
}

export async function getAllBatches() {
  const db = await getDB();
  return db.getAll(BATCH_STORE);
}

export async function addBatch(batch: any) {
  const db = await getDB();
  await db.put(BATCH_STORE, batch);
}

export async function deleteBatch(batchId: string) {
  const db = await getDB();
  await db.delete(BATCH_STORE, batchId);
}
