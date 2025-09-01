import { createHash, createHmac } from 'crypto'
import { HardwareFingerprintService } from './hardware-fingerprint'
import { License, LicenseValidationResult } from './types'

export class LicenseManager {
  private static instance: LicenseManager
  private hardwareService: HardwareFingerprintService
  private currentLicense: License | null = null
  private validationCache: Map<string, LicenseValidationResult> = new Map()
  private readonly CACHE_TTL = 24 * 60 * 60 * 1000 // 24 hours

  private constructor() {
    this.hardwareService = HardwareFingerprintService.getInstance()
  }

  public static getInstance(): LicenseManager {
    if (!LicenseManager.instance) {
      LicenseManager.instance = new LicenseManager()
    }
    return LicenseManager.instance
  }

  /**
   * Validate a license key
   */
  public async validateLicense(licenseKey: string): Promise<LicenseValidationResult> {
    try {
      // Check cache first
      const cacheKey = `${licenseKey}_${await this.hardwareService.generateFingerprint()}`
      const cached = this.validationCache.get(cacheKey)
      if (cached && this.isCacheValid(cached)) {
        return cached
      }

      // Generate hardware fingerprint
      const hardwareFingerprint = await this.hardwareService.generateFingerprint()
      
      // Validate license format
      if (!this.isValidLicenseFormat(licenseKey)) {
        const result: LicenseValidationResult = {
          isValid: false,
          error: 'Invalid license key format'
        }
        this.cacheResult(cacheKey, result)
        return result
      }

      // Extract license information
      const licenseInfo = this.extractLicenseInfo(licenseKey)
      if (!licenseInfo) {
        const result: LicenseValidationResult = {
          isValid: false,
          error: 'Failed to extract license information'
        }
        this.cacheResult(cacheKey, result)
        return result
      }

      // Validate hardware binding
      if (licenseInfo.hardwareFingerprint !== hardwareFingerprint) {
        const result: LicenseValidationResult = {
          isValid: false,
          error: 'License is not valid for this machine',
          warnings: ['Hardware fingerprint mismatch']
        }
        this.cacheResult(cacheKey, result)
        return result
      }

      // Validate expiration
      if (licenseInfo.expiresAt && new Date() > licenseInfo.expiresAt) {
        const result: LicenseValidationResult = {
          isValid: false,
          error: 'License has expired',
          license: licenseInfo
        }
        this.cacheResult(cacheKey, result)
        return result
      }

      // Validate features and limits
      const validationResult = this.validateLicenseFeatures(licenseInfo)
      if (!validationResult.isValid) {
        this.cacheResult(cacheKey, validationResult)
        return validationResult
      }

      // License is valid
      const result: LicenseValidationResult = {
        isValid: true,
        license: licenseInfo
      }

      this.currentLicense = licenseInfo
      this.cacheResult(cacheKey, result)
      return result

    } catch (error) {
      console.error('License validation failed:', error)
      return {
        isValid: false,
        error: 'License validation failed due to system error'
      }
    }
  }

  /**
   * Generate a new license key
   */
  public generateLicenseKey(
    hardwareFingerprint: string,
    features: string[] = ['basic'],
    maxCounters: number = 1,
    expiresAt?: Date
  ): string {
    const licenseData = {
      hardwareFingerprint,
      features: features.sort(),
      maxCounters,
      expiresAt: expiresAt?.toISOString(),
      issuedAt: new Date().toISOString(),
      version: '1.0'
    }

    const dataString = JSON.stringify(licenseData, Object.keys(licenseData).sort())
    const hash = createHash('sha256').update(dataString).digest('hex')
    
    // Create HMAC for verification
    const secret = process.env.LICENSE_SECRET || 'krushi-kendra-default-secret'
    const hmac = createHmac('sha256', secret).update(dataString).digest('hex')

    // Combine data, hash, and HMAC
    const combined = Buffer.from(dataString).toString('base64')
    const licenseKey = `${combined}.${hash}.${hmac}`

    return licenseKey
  }

  /**
   * Get current active license
   */
  public getCurrentLicense(): License | null {
    return this.currentLicense
  }

  /**
   * Check if current license allows a specific feature
   */
  public hasFeature(feature: string): boolean {
    if (!this.currentLicense) return false
    return this.currentLicense.features.includes(feature) || 
           this.currentLicense.features.includes('premium')
  }

  /**
   * Check if current license allows additional counters
   */
  public canAddCounter(): boolean {
    if (!this.currentLicense) return false
    // This would need to be implemented with actual counter tracking
    return true // Placeholder
  }

  /**
   * Get license expiration status
   */
  public getExpirationStatus(): 'valid' | 'expiring' | 'expired' {
    if (!this.currentLicense?.expiresAt) return 'valid'
    
    const now = new Date()
    const expiresAt = this.currentLicense.expiresAt
    const daysUntilExpiry = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysUntilExpiry < 0) return 'expired'
    if (daysUntilExpiry <= 30) return 'expiring'
    return 'valid'
  }

  /**
   * Get days until license expires
   */
  public getDaysUntilExpiry(): number | null {
    if (!this.currentLicense?.expiresAt) return null
    
    const now = new Date()
    const expiresAt = this.currentLicense.expiresAt
    return Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  }

  /**
   * Validate license format
   */
  private isValidLicenseFormat(licenseKey: string): boolean {
    const parts = licenseKey.split('.')
    return parts.length === 3 && 
           parts[0].length > 0 && 
           parts[1].length === 64 && 
           parts[2].length === 64
  }

  /**
   * Extract license information from license key
   */
  private extractLicenseInfo(licenseKey: string): License | null {
    try {
      const parts = licenseKey.split('.')
      if (parts.length !== 3) return null

      const [dataBase64, hash, hmac] = parts
      
      // Verify HMAC
      const secret = process.env.LICENSE_SECRET || 'krushi-kendra-default-secret'
      const expectedHmac = createHmac('sha256', secret).update(dataBase64).digest('hex')
      if (hmac !== expectedHmac) {
        console.warn('License HMAC verification failed')
        return null
      }

      // Decode and parse data
      const dataString = Buffer.from(dataBase64, 'base64').toString('utf-8')
      const licenseData = JSON.parse(dataString)

      // Verify hash
      const expectedHash = createHash('sha256').update(dataString).digest('hex')
      if (hash !== expectedHash) {
        console.warn('License hash verification failed')
        return null
      }

      // Create license object
      const machineName = await this.getMachineName()
      const license: License = {
        id: this.generateLicenseId(),
        licenseKey,
        hardwareFingerprint: licenseData.hardwareFingerprint,
        machineName,
        isActive: true,
        activatedAt: new Date(licenseData.issuedAt),
        expiresAt: licenseData.expiresAt ? new Date(licenseData.expiresAt) : undefined,
        features: licenseData.features || ['basic'],
        maxCounters: licenseData.maxCounters || 1,
        createdAt: new Date(licenseData.issuedAt),
        updatedAt: new Date()
      }

      return license

    } catch (error) {
      console.error('Failed to extract license information:', error)
      return null
    }
  }

  /**
   * Validate license features and limits
   */
  private validateLicenseFeatures(license: License): LicenseValidationResult {
    const warnings: string[] = []

    // Check if license is active
    if (!license.isActive) {
      return {
        isValid: false,
        error: 'License is not active',
        license
      }
    }

    // Check expiration
    if (license.expiresAt && new Date() > license.expiresAt) {
      return {
        isValid: false,
        error: 'License has expired',
        license
      }
    }

    // Check if expiring soon
    if (license.expiresAt) {
      const daysUntilExpiry = this.getDaysUntilExpiry()
      if (daysUntilExpiry !== null && daysUntilExpiry <= 7) {
        warnings.push(`License expires in ${daysUntilExpiry} days`)
      }
    }

    // Check feature availability
    if (!license.features.includes('basic')) {
      warnings.push('License does not include basic features')
    }

    return {
      isValid: true,
      license,
      warnings: warnings.length > 0 ? warnings : undefined
    }
  }

  /**
   * Generate a unique license ID
   */
  private generateLicenseId(): string {
    return `lic_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
  }

  /**
   * Get machine name
   */
  private async getMachineName(): Promise<string> {
    try {
      const hardwareInfo = await this.hardwareService.getHardwareInfo()
      return hardwareInfo.hostname
    } catch (error) {
      return 'Unknown Machine'
    }
  }

  /**
   * Check if cached result is still valid
   */
  private isCacheValid(result: LicenseValidationResult): boolean {
    if (!result.license?.updatedAt) return false
    
    const now = Date.now()
    const cacheAge = now - result.license.updatedAt.getTime()
    return cacheAge < this.CACHE_TTL
  }

  /**
   * Cache validation result
   */
  private cacheResult(key: string, result: LicenseValidationResult): void {
    this.validationCache.set(key, result)
    
    // Clean up old cache entries
    if (this.validationCache.size > 100) {
      const keys = Array.from(this.validationCache.keys())
      const oldestKey = keys[0]
      this.validationCache.delete(oldestKey)
    }
  }

  /**
   * Clear validation cache
   */
  public clearCache(): void {
    this.validationCache.clear()
  }

  /**
   * Get cached validation results count
   */
  public getCacheSize(): number {
    return this.validationCache.size
  }
}
