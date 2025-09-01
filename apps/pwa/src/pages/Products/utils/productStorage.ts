import { openDB } from 'idb';

const DB_NAME = 'krushi-kendra-products';
const DB_VERSION = 2;
const PRODUCT_STORE = 'products';
const BATCH_STORE = 'batches';
const DEALER_RETURN_STORE = 'dealer-returns';

// Database reset utility
export async function resetDatabase() {
  try {
    // Close any existing connections
    const db = await openDB(DB_NAME, DB_VERSION);
    db.close();
    
    // Delete the database
    await deleteDB(DB_NAME);
    
    console.log('Database reset successfully');
    return true;
  } catch (error) {
    console.error('Error resetting database:', error);
    return false;
  }
}

// Helper function to delete database
async function deleteDB(name: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// Database health check
export async function checkDatabaseHealth() {
  try {
    const db = await openDB(DB_NAME, DB_VERSION);
    const stores = db.objectStoreNames;
    
    const health = {
      isHealthy: true,
      version: db.version,
      stores: Array.from(stores),
      hasProducts: stores.contains(PRODUCT_STORE),
      hasBatches: stores.contains(BATCH_STORE),
      hasDealerReturns: stores.contains(DEALER_RETURN_STORE)
    };
    
    db.close();
    return health;
  } catch (error) {
    return {
      isHealthy: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      version: 0,
      stores: [],
      hasProducts: false,
      hasBatches: false,
      hasDealerReturns: false
    };
  }
}

// Export the main database functions
export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion) {
      // Create stores if they don't exist
      if (!db.objectStoreNames.contains(PRODUCT_STORE)) {
        db.createObjectStore(PRODUCT_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BATCH_STORE)) {
        db.createObjectStore(BATCH_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(DEALER_RETURN_STORE)) {
        db.createObjectStore(DEALER_RETURN_STORE, { keyPath: 'id' });
      }
      
      // Handle version upgrades
      if (oldVersion < 2) {
        console.log('Upgrading database from version', oldVersion, 'to', newVersion);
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

export async function updateBatchStock(batchId: string, quantity: number, operation: 'add' | 'subtract') {
  const db = await getDB();
  const batch = await db.get(BATCH_STORE, batchId);
  
  if (batch) {
    if (operation === 'add') {
      batch.stockQuantity += quantity;
    } else {
      batch.stockQuantity = Math.max(0, batch.stockQuantity - quantity);
    }
    batch.updatedAt = new Date().toISOString();
    await db.put(BATCH_STORE, batch);
  }
}
