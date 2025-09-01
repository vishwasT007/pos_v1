import { openDB, IDBPDatabase } from 'idb'
import { getEnvironmentConfig } from '../config/environment'
import { logger } from '../utils/logger'

export interface DatabaseMigration {
  version: number
  name: string
  up: (db: IDBPDatabase) => Promise<void>
  down?: (db: IDBPDatabase) => Promise<void>
}

export interface DatabaseConfig {
  name: string
  version: number
  stores: {
    name: string
    keyPath: string
    indexes?: Array<{
      name: string
      keyPath: string | string[]
      options?: IDBIndexParameters
    }>
  }[]
}

class DatabaseManager {
  private static instance: DatabaseManager
  private db: IDBPDatabase | null = null
  private migrations: DatabaseMigration[] = []
  private config: DatabaseConfig

  private constructor() {
    const envConfig = getEnvironmentConfig()
    this.config = {
      name: envConfig.DATABASE_NAME,
      version: envConfig.DATABASE_VERSION,
      stores: [
        {
          name: 'products',
          keyPath: 'id',
          indexes: [
            { name: 'name', keyPath: 'name' },
            { name: 'category', keyPath: 'category' },
            { name: 'hsnCode', keyPath: 'hsnCode' }
          ]
        },
        {
          name: 'batches',
          keyPath: 'id',
          indexes: [
            { name: 'productId', keyPath: 'productId' },
            { name: 'batchNumber', keyPath: 'batchNumber' },
            { name: 'expiryDate', keyPath: 'expiryDate' },
            { name: 'dealerId', keyPath: 'dealerId' }
          ]
        },
        {
          name: 'dealer-returns',
          keyPath: 'id',
          indexes: [
            { name: 'dealerId', keyPath: 'dealerId' },
            { name: 'returnNumber', keyPath: 'returnNumber' },
            { name: 'status', keyPath: 'status' },
            { name: 'returnDate', keyPath: 'returnDate' }
          ]
        },
        {
          name: 'customers',
          keyPath: 'id',
          indexes: [
            { name: 'name', keyPath: 'name' },
            { name: 'phone', keyPath: 'phone' },
            { name: 'email', keyPath: 'email' }
          ]
        },
        {
          name: 'sales',
          keyPath: 'id',
          indexes: [
            { name: 'customerId', keyPath: 'customerId' },
            { name: 'saleDate', keyPath: 'saleDate' },
            { name: 'invoiceNumber', keyPath: 'invoiceNumber' }
          ]
        },
        {
          name: 'purchases',
          keyPath: 'id',
          indexes: [
            { name: 'dealerId', keyPath: 'dealerId' },
            { name: 'purchaseDate', keyPath: 'purchaseDate' },
            { name: 'invoiceNumber', keyPath: 'invoiceNumber' }
          ]
        }
      ]
    }
  }

  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  async initialize(): Promise<void> {
    try {
      logger.info('Initializing database', { 
        name: this.config.name, 
        version: this.config.version 
      })

      this.db = await openDB(this.config.name, this.config.version, {
        upgrade: (db, oldVersion, newVersion) => {
          logger.info('Database upgrade triggered', { oldVersion, newVersion })
          this.handleUpgrade(db, oldVersion, newVersion)
        },
        blocked: () => {
          logger.warn('Database blocked - another connection is open')
        },
        blocking: () => {
          logger.warn('Database blocking - this connection is blocking another')
        },
        terminated: () => {
          logger.error('Database connection terminated unexpectedly')
          this.db = null
        }
      })

      await this.runMigrations()
      logger.info('Database initialized successfully')
    } catch (error) {
      logger.error('Failed to initialize database', error as Error)
      throw error
    }
  }

  private handleUpgrade(db: IDBPDatabase, oldVersion: number, newVersion: number): void {
    logger.info('Handling database upgrade', { oldVersion, newVersion })

    // Create stores if they don't exist
    this.config.stores.forEach(storeConfig => {
      if (!db.objectStoreNames.contains(storeConfig.name)) {
        logger.info('Creating store', { storeName: storeConfig.name })
        const store = db.createObjectStore(storeConfig.name, { 
          keyPath: storeConfig.keyPath 
        })

        // Create indexes
        storeConfig.indexes?.forEach(indexConfig => {
          store.createIndex(
            indexConfig.name, 
            indexConfig.keyPath, 
            indexConfig.options
          )
        })
      }
    })
  }

  private async runMigrations(): Promise<void> {
    if (this.migrations.length === 0) return

    const currentVersion = await this.getCurrentMigrationVersion()
    const pendingMigrations = this.migrations
      .filter(m => m.version > currentVersion)
      .sort((a, b) => a.version - b.version)

    for (const migration of pendingMigrations) {
      try {
        logger.info('Running migration', { 
          version: migration.version, 
          name: migration.name 
        })
        
        await migration.up(this.db!)
        await this.setCurrentMigrationVersion(migration.version)
        
        logger.info('Migration completed', { 
          version: migration.version, 
          name: migration.name 
        })
      } catch (error) {
        logger.error('Migration failed', error as Error, {
          version: migration.version,
          name: migration.name
        })
        throw error
      }
    }
  }

  private async getCurrentMigrationVersion(): Promise<number> {
    try {
      const version = localStorage.getItem(`${this.config.name}_migration_version`)
      return version ? parseInt(version) : 0
    } catch (error) {
      logger.warn('Failed to get migration version, defaulting to 0', error as Error)
      return 0
    }
  }

  private async setCurrentMigrationVersion(version: number): Promise<void> {
    try {
      localStorage.setItem(`${this.config.name}_migration_version`, version.toString())
    } catch (error) {
      logger.warn('Failed to set migration version', error as Error)
    }
  }

  async getDatabase(): Promise<IDBPDatabase> {
    if (!this.db) {
      await this.initialize()
    }
    return this.db!
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
      logger.info('Database connection closed')
    }
  }

  async clear(): Promise<void> {
    const db = await this.getDatabase()
    const storeNames = db.objectStoreNames
    
    for (const storeName of storeNames) {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      await store.clear()
    }
    
    logger.info('Database cleared')
  }

  async export(): Promise<Record<string, any[]>> {
    const db = await this.getDatabase()
    const exportData: Record<string, any[]> = {}
    
    for (const storeName of db.objectStoreNames) {
      const tx = db.transaction(storeName, 'readonly')
      const store = tx.objectStore(storeName)
      exportData[storeName] = await store.getAll()
    }
    
    logger.info('Database exported', { storeCount: Object.keys(exportData).length })
    return exportData
  }

  async import(data: Record<string, any[]>): Promise<void> {
    const db = await this.getDatabase()
    
    for (const [storeName, records] of Object.entries(data)) {
      if (db.objectStoreNames.contains(storeName)) {
        const tx = db.transaction(storeName, 'readwrite')
        const store = tx.objectStore(storeName)
        
        for (const record of records) {
          await store.put(record)
        }
      }
    }
    
    logger.info('Database imported', { storeCount: Object.keys(data).length })
  }

  // Migration management
  addMigration(migration: DatabaseMigration): void {
    this.migrations.push(migration)
    this.migrations.sort((a, b) => a.version - b.version)
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const db = await this.getDatabase()
      return db.objectStoreNames.length > 0
    } catch (error) {
      logger.error('Database health check failed', error as Error)
      return false
    }
  }
}

export const databaseManager = DatabaseManager.getInstance()

// Convenience functions
export const getDB = () => databaseManager.getDatabase()
export const closeDB = () => databaseManager.close()
export const clearDB = () => databaseManager.clear()
export const exportDB = () => databaseManager.export()
export const importDB = (data: Record<string, any[]>) => databaseManager.import(data)
export const healthCheck = () => databaseManager.healthCheck()
