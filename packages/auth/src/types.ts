export interface HardwareInfo {
  machineId: string
  hostname: string
  platform: string
  arch: string
  cpus: number
  totalMemory: number
  networkInterfaces: NetworkInterface[]
  diskInfo: DiskInfo[]
}

export interface NetworkInterface {
  name: string
  address: string
  mac: string
  family: string
}

export interface DiskInfo {
  device: string
  size: number
  mountPoint: string
}

export interface License {
  id: string
  licenseKey: string
  hardwareFingerprint: string
  machineName: string
  isActive: boolean
  activatedAt: Date
  expiresAt?: Date
  features: string[]
  maxCounters: number
  createdAt: Date
  updatedAt: Date
}

export interface LicenseValidationResult {
  isValid: boolean
  license?: License
  error?: string
  warnings?: string[]
}

export interface User {
  id: string
  username: string
  role: UserRole
  name: string
  email?: string
  isActive: boolean
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  CASHIER = 'CASHIER'
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResult {
  success: boolean
  user?: User
  token?: string
  error?: string
}

export interface AuthContext {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<LoginResult>
  logout: () => void
  refreshToken: () => Promise<boolean>
}

export interface JWTPayload {
  userId: string
  username: string
  role: UserRole
  iat: number
  exp: number
}

export interface PasswordChangeRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface PasswordResetRequest {
  email: string
  resetToken: string
  newPassword: string
}
