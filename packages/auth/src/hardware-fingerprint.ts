import { execSync } from 'child_process'
import { networkInterfaces, hostname, platform, arch, cpus, totalmem } from 'os'
import { createHash } from 'crypto'
import { HardwareInfo, NetworkInterface, DiskInfo } from './types'

export class HardwareFingerprintService {
  private static instance: HardwareFingerprintService
  private cachedFingerprint: string | null = null

  private constructor() {}

  public static getInstance(): HardwareFingerprintService {
    if (!HardwareFingerprintService.instance) {
      HardwareFingerprintService.instance = new HardwareFingerprintService()
    }
    return HardwareFingerprintService.instance
  }

  /**
   * Generate a unique hardware fingerprint for the current machine
   */
  public async generateFingerprint(): Promise<string> {
    if (this.cachedFingerprint) {
      return this.cachedFingerprint
    }

    try {
      const hardwareInfo = await this.getHardwareInfo()
      const fingerprint = this.createFingerprint(hardwareInfo)
      this.cachedFingerprint = fingerprint
      return fingerprint
    } catch (error) {
      console.error('Failed to generate hardware fingerprint:', error)
      // Fallback to a basic fingerprint
      return this.createFallbackFingerprint()
    }
  }

  /**
   * Get detailed hardware information
   */
  public async getHardwareInfo(): Promise<HardwareInfo> {
    const networkInterfaces = this.getNetworkInterfaces()
    const diskInfo = await this.getDiskInfo()

    return {
      machineId: await this.getMachineId(),
      hostname: hostname(),
      platform: platform(),
      arch: arch(),
      cpus: cpus().length,
      totalMemory: totalmem(),
      networkInterfaces,
      diskInfo
    }
  }

  /**
   * Create a unique fingerprint from hardware information
   */
  private createFingerprint(hardwareInfo: HardwareInfo): string {
    const fingerprintData = {
      machineId: hardwareInfo.machineId,
      hostname: hardwareInfo.hostname,
      platform: hardwareInfo.platform,
      arch: hardwareInfo.arch,
      cpus: hardwareInfo.cpus,
      totalMemory: hardwareInfo.totalMemory,
      // Use primary network interface MAC address
      primaryMac: this.getPrimaryMacAddress(hardwareInfo.networkInterfaces),
      // Use primary disk serial
      primaryDisk: hardwareInfo.diskInfo[0]?.device || 'unknown'
    }

    const fingerprintString = JSON.stringify(fingerprintData, Object.keys(fingerprintData).sort())
    return createHash('sha256').update(fingerprintString).digest('hex')
  }

  /**
   * Get machine ID using platform-specific methods
   */
  private async getMachineId(): Promise<string> {
    try {
      switch (platform()) {
        case 'win32':
          return this.getWindowsMachineId()
        case 'darwin':
          return this.getMacMachineId()
        case 'linux':
          return this.getLinuxMachineId()
        default:
          return this.getFallbackMachineId()
      }
    } catch (error) {
      console.warn('Failed to get platform-specific machine ID, using fallback:', error)
      return this.getFallbackMachineId()
    }
  }

  /**
   * Get Windows machine ID
   */
  private getWindowsMachineId(): string {
    try {
      const output = execSync('wmic csproduct get uuid', { encoding: 'utf8' })
      const lines = output.trim().split('\n')
      if (lines.length > 1) {
        const uuid = lines[1].trim()
        if (uuid && uuid !== 'UUID') {
          return uuid
        }
      }
    } catch (error) {
      console.warn('Failed to get Windows UUID:', error)
    }

    try {
      const output = execSync('wmic bios get serialnumber', { encoding: 'utf8' })
      const lines = output.trim().split('\n')
      if (lines.length > 1) {
        const serial = lines[1].trim()
        if (serial && serial !== 'SerialNumber') {
          return serial
        }
      }
    } catch (error) {
      console.warn('Failed to get Windows BIOS serial:', error)
    }

    return this.getFallbackMachineId()
  }

  /**
   * Get macOS machine ID
   */
  private getMacMachineId(): string {
    try {
      const output = execSync('ioreg -l | grep IOPlatformSerialNumber', { encoding: 'utf8' })
      const match = output.match(/"([^"]+)"/)
      if (match && match[1]) {
        return match[1]
      }
    } catch (error) {
      console.warn('Failed to get macOS serial:', error)
    }

    try {
      const output = execSync('system_profiler SPHardwareDataType | grep "Serial Number"', { encoding: 'utf8' })
      const match = output.match(/Serial Number:\s*(.+)/)
      if (match && match[1]) {
        return match[1].trim()
      }
    } catch (error) {
      console.warn('Failed to get macOS hardware serial:', error)
    }

    return this.getFallbackMachineId()
  }

  /**
   * Get Linux machine ID
   */
  private getLinuxMachineId(): string {
    try {
      // Try to read machine-id file
      const output = execSync('cat /etc/machine-id', { encoding: 'utf8' })
      if (output.trim()) {
        return output.trim()
      }
    } catch (error) {
      console.warn('Failed to read /etc/machine-id:', error)
    }

    try {
      // Try to read product_uuid
      const output = execSync('cat /sys/class/dmi/id/product_uuid', { encoding: 'utf8' })
      if (output.trim()) {
        return output.trim()
      }
    } catch (error) {
      console.warn('Failed to read product_uuid:', error)
    }

    try {
      // Try to get CPU info
      const output = execSync('cat /proc/cpuinfo | grep "Serial"', { encoding: 'utf8' })
      const match = output.match(/Serial\s*:\s*(.+)/)
      if (match && match[1]) {
        return match[1].trim()
      }
    } catch (error) {
      console.warn('Failed to get CPU serial:', error)
    }

    return this.getFallbackMachineId()
  }

  /**
   * Get fallback machine ID using basic system information
   */
  private getFallbackMachineId(): string {
    const fallbackData = {
      hostname: hostname(),
      platform: platform(),
      arch: arch(),
      cpus: cpus().length,
      totalMemory: totalmem()
    }
    
    const fallbackString = JSON.stringify(fallbackData)
    return createHash('md5').update(fallbackString).digest('hex')
  }

  /**
   * Get network interfaces information
   */
  private getNetworkInterfaces(): NetworkInterface[] {
    const interfaces = networkInterfaces()
    const result: NetworkInterface[] = []

    for (const [name, nets] of Object.entries(interfaces)) {
      if (nets) {
        for (const net of nets) {
          if (net.family === 'IPv4' && !net.internal) {
            result.push({
              name,
              address: net.address,
              mac: net.mac,
              family: net.family
            })
          }
        }
      }
    }

    return result
  }

  /**
   * Get disk information
   */
  private async getDiskInfo(): Promise<DiskInfo[]> {
    try {
      switch (platform()) {
        case 'win32':
          return this.getWindowsDiskInfo()
        case 'darwin':
          return this.getMacDiskInfo()
        case 'linux':
          return this.getLinuxDiskInfo()
        default:
          return []
      }
    } catch (error) {
      console.warn('Failed to get disk information:', error)
      return []
    }
  }

  /**
   * Get Windows disk information
   */
  private getWindowsDiskInfo(): DiskInfo[] {
    try {
      const output = execSync('wmic diskdrive get size,deviceid', { encoding: 'utf8' })
      const lines = output.trim().split('\n').slice(1) // Skip header
      return lines
        .filter(line => line.trim())
        .map(line => {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 2) {
            return {
              device: parts[0],
              size: parseInt(parts[1]) || 0,
              mountPoint: 'C:' // Default mount point for Windows
            }
          }
          return null
        })
        .filter((disk): disk is DiskInfo => disk !== null)
    } catch (error) {
      console.warn('Failed to get Windows disk info:', error)
      return []
    }
  }

  /**
   * Get macOS disk information
   */
  private getMacDiskInfo(): DiskInfo[] {
    try {
      const output = execSync('diskutil list', { encoding: 'utf8' })
      const lines = output.trim().split('\n')
      const disks: DiskInfo[] = []
      
      for (const line of lines) {
        if (line.includes('/dev/disk')) {
          const match = line.match(/\/dev\/disk\d+/)
          if (match) {
            disks.push({
              device: match[0],
              size: 0, // Size not easily available from diskutil list
              mountPoint: '/'
            })
          }
        }
      }
      
      return disks
    } catch (error) {
      console.warn('Failed to get macOS disk info:', error)
      return []
    }
  }

  /**
   * Get Linux disk information
   */
  private getLinuxDiskInfo(): DiskInfo[] {
    try {
      const output = execSync('lsblk -d -o NAME,SIZE,MOUNTPOINT', { encoding: 'utf8' })
      const lines = output.trim().split('\n').slice(1) // Skip header
      return lines
        .filter(line => line.trim())
        .map(line => {
          const parts = line.trim().split(/\s+/)
          if (parts.length >= 2) {
            return {
              device: `/dev/${parts[0]}`,
              size: this.parseLinuxSize(parts[1]),
              mountPoint: parts[2] || ''
            }
          }
          return null
        })
        .filter((disk): disk is DiskInfo => disk !== null)
    } catch (error) {
      console.warn('Failed to get Linux disk info:', error)
      return []
    }
  }

  /**
   * Parse Linux size string (e.g., "100G", "500M")
   */
  private parseLinuxSize(sizeStr: string): number {
    const size = parseInt(sizeStr)
    if (sizeStr.includes('G')) return size * 1024 * 1024 * 1024
    if (sizeStr.includes('M')) return size * 1024 * 1024
    if (sizeStr.includes('K')) return size * 1024
    return size
  }

  /**
   * Get primary MAC address from network interfaces
   */
  private getPrimaryMacAddress(interfaces: NetworkInterface[]): string {
    // Prefer Ethernet over WiFi, and non-loopback interfaces
    const ethernet = interfaces.find(iface => 
      iface.name.toLowerCase().includes('ethernet') || 
      iface.name.toLowerCase().includes('eth')
    )
    
    if (ethernet) return ethernet.mac
    
    // Fallback to first available interface
    return interfaces[0]?.mac || '00:00:00:00:00:00'
  }

  /**
   * Create a fallback fingerprint when hardware detection fails
   */
  private createFallbackFingerprint(): string {
    const fallbackData = {
      hostname: hostname(),
      platform: platform(),
      timestamp: Date.now()
    }
    
    const fallbackString = JSON.stringify(fallbackData)
    return createHash('sha256').update(fallbackString).digest('hex')
  }

  /**
   * Clear cached fingerprint (useful for testing)
   */
  public clearCache(): void {
    this.cachedFingerprint = null
  }
}
