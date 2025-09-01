import * as fs from 'fs-extra'
import * as path from 'path'
import * as archiver from 'archiver'
import * as extract from 'extract-zip'
import { EncryptionService } from './encryption'
import { GoogleDriveService } from './google-drive'
import { BackupConfig, BackupResult, RestoreResult, BackupMetadata } from './types'

export class BackupManager {
  private config: BackupConfig
  private encryptionService: EncryptionService
  private googleDriveService: GoogleDriveService

  constructor(config: BackupConfig) {
    this.config = config
    this.encryptionService = new EncryptionService(config.encryptionKey)
    this.googleDriveService = new GoogleDriveService({
      clientId: config.googleDriveClientId,
      clientSecret: config.googleDriveClientSecret,
      redirectUri: 'urn:ietf:wg:oauth:2.0:oob',
      scopes: ['https://www.googleapis.com/auth/drive.file']
    })
  }

  async createBackup(databasePath: string, description?: string): Promise<BackupResult> {
    try {
      const timestamp = new Date()
      const backupId = `backup-${timestamp.getTime()}`
      const backupFileName = `${backupId}.zip`
      const backupPath = path.join(this.config.backupPath, backupFileName)

      // Ensure backup directory exists
      await fs.ensureDir(this.config.backupPath)

      // Create encrypted backup
      const archive = archiver('zip', { zlib: { level: 9 } })
      const output = fs.createWriteStream(backupPath)

      archive.pipe(output)

      // Add database file to archive
      archive.file(databasePath, { name: 'database.db' })

      // Add metadata
      const metadata: BackupMetadata = {
        id: backupId,
        timestamp,
        size: 0, // Will be updated after creation
        version: '1.0.0',
        checksum: '',
        description
      }

      archive.append(JSON.stringify(metadata), { name: 'metadata.json' })

      // Finalize archive
      await archive.finalize()

      // Update metadata with actual size and checksum
      const stats = await fs.stat(backupPath)
      metadata.size = stats.size
      metadata.checksum = this.encryptionService.generateChecksum(backupPath)

      // Encrypt the backup file
      const fileBuffer = await fs.readFile(backupPath)
      const encryptedBuffer = this.encryptionService.encryptFile(fileBuffer)
      await fs.writeFile(backupPath, encryptedBuffer)

      return {
        success: true,
        backupId,
        filePath: backupPath,
        metadata
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async restoreBackup(backupPath: string, targetPath: string): Promise<RestoreResult> {
    try {
      // Decrypt the backup file
      const encryptedBuffer = await fs.readFile(backupPath)
      const decryptedBuffer = this.encryptionService.decryptFile(encryptedBuffer)

      // Create temporary decrypted file
      const tempPath = backupPath + '.temp'
      await fs.writeFile(tempPath, decryptedBuffer)

      // Extract backup
      await extract(tempPath, { dir: path.dirname(targetPath) })

      // Clean up temp file
      await fs.remove(tempPath)

      return {
        success: true,
        restoredFrom: backupPath
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async uploadToGoogleDrive(backupPath: string): Promise<boolean> {
    try {
      const fileName = path.basename(backupPath)
      const fileId = await this.googleDriveService.uploadFile(backupPath, fileName)
      return fileId !== null
    } catch (error) {
      console.error('Google Drive upload failed:', error)
      return false
    }
  }

  async downloadFromGoogleDrive(fileId: string, destinationPath: string): Promise<boolean> {
    try {
      return await this.googleDriveService.downloadFile(fileId, destinationPath)
    } catch (error) {
      console.error('Google Drive download failed:', error)
      return false
    }
  }

  async listGoogleDriveBackups(): Promise<Array<{ id: string; name: string; modifiedTime: string }>> {
    try {
      return await this.googleDriveService.listBackups()
    } catch (error) {
      console.error('Failed to list Google Drive backups:', error)
      return []
    }
  }

  async cleanupOldBackups(): Promise<void> {
    try {
      const files = await fs.readdir(this.config.backupPath)
      const backupFiles = files
        .filter(file => file.endsWith('.zip'))
        .map(file => ({
          name: file,
          path: path.join(this.config.backupPath, file),
          stats: null as any
        }))

      // Get file stats
      for (const file of backupFiles) {
        file.stats = await fs.stat(file.path)
      }

      // Sort by modification time (oldest first)
      backupFiles.sort((a, b) => a.stats.mtime.getTime() - b.stats.mtime.getTime())

      // Remove old backups beyond max count
      if (backupFiles.length > this.config.maxBackupCount) {
        const toRemove = backupFiles.slice(0, backupFiles.length - this.config.maxBackupCount)
        for (const file of toRemove) {
          await fs.remove(file.path)
          console.log(`Removed old backup: ${file.name}`)
        }
      }
    } catch (error) {
      console.error('Backup cleanup failed:', error)
    }
  }
}
