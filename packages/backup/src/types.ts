export interface BackupConfig {
  googleDriveClientId: string
  googleDriveClientSecret: string
  encryptionKey: string
  backupPath: string
  autoBackupEnabled: boolean
  autoBackupFrequency: 'daily' | 'weekly' | 'monthly'
  maxBackupCount: number
}

export interface BackupMetadata {
  id: string
  timestamp: Date
  size: number
  version: string
  checksum: string
  description?: string
}

export interface BackupResult {
  success: boolean
  backupId?: string
  filePath?: string
  error?: string
  metadata?: BackupMetadata
}

export interface RestoreResult {
  success: boolean
  restoredFrom?: string
  error?: string
}

export interface GoogleDriveConfig {
  clientId: string
  clientSecret: string
  redirectUri: string
  scopes: string[]
}
