import CryptoJS from 'crypto-js'

export class EncryptionService {
  private encryptionKey: string

  constructor(encryptionKey: string) {
    this.encryptionKey = encryptionKey
  }

  encrypt(data: string): string {
    return CryptoJS.AES.encrypt(data, this.encryptionKey).toString()
  }

  decrypt(encryptedData: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.encryptionKey)
    return bytes.toString(CryptoJS.enc.Utf8)
  }

  encryptFile(fileBuffer: Buffer): Buffer {
    const encrypted = CryptoJS.AES.encrypt(
      CryptoJS.lib.WordArray.create(fileBuffer),
      this.encryptionKey
    )
    return Buffer.from(encrypted.toString())
  }

  decryptFile(encryptedBuffer: Buffer): Buffer {
    const decrypted = CryptoJS.AES.decrypt(
      encryptedBuffer.toString(),
      this.encryptionKey
    )
    return Buffer.from(decrypted.toString(CryptoJS.enc.Utf8))
  }

  generateChecksum(data: string | Buffer): string {
    return CryptoJS.SHA256(data).toString()
  }
}
