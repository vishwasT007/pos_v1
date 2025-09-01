import { hash, compare } from 'bcryptjs'
import { sign, verify } from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { 
  User, 
  UserRole, 
  LoginCredentials, 
  LoginResult, 
  JWTPayload,
  PasswordChangeRequest,
  PasswordResetRequest
} from './types'

export class AuthService {
  private static instance: AuthService
  private readonly JWT_SECRET: string
  private readonly JWT_EXPIRES_IN: string
  private readonly REFRESH_TOKEN_EXPIRES_IN: string
  private refreshTokens: Map<string, { userId: string; expiresAt: Date }> = new Map()

  private constructor() {
    this.JWT_SECRET = process.env.JWT_SECRET || 'krushi-kendra-jwt-secret'
    this.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'
    this.REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d'
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  /**
   * Authenticate user with username and password
   */
  public async authenticateUser(credentials: LoginCredentials): Promise<LoginResult> {
    try {
      // In a real application, this would query the database
      // For now, we'll use a mock authentication
      const user = await this.findUserByUsername(credentials.username)
      
      if (!user) {
        return {
          success: false,
          error: 'Invalid username or password'
        }
      }

      if (!user.isActive) {
        return {
          success: false,
          error: 'Account is deactivated'
        }
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(credentials.password, user.password)
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Invalid username or password'
        }
      }

      // Update last login
      user.lastLoginAt = new Date()

      // Generate JWT token
      const token = this.generateJWT(user)
      const refreshToken = this.generateRefreshToken(user.id)

      return {
        success: true,
        user,
        token
      }

    } catch (error) {
      console.error('Authentication failed:', error)
      return {
        success: false,
        error: 'Authentication failed due to system error'
      }
    }
  }

  /**
   * Generate JWT token for user
   */
  public generateJWT(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + this.parseJWTExpiry(this.JWT_EXPIRES_IN)
    }

    return sign(payload, this.JWT_SECRET, { expiresIn: this.JWT_EXPIRES_IN })
  }

  /**
   * Verify JWT token
   */
  public verifyJWT(token: string): JWTPayload | null {
    try {
      const decoded = verify(token, this.JWT_SECRET) as JWTPayload
      return decoded
    } catch (error) {
      console.error('JWT verification failed:', error)
      return null
    }
  }

  /**
   * Generate refresh token
   */
  public generateRefreshToken(userId: string): string {
    const refreshToken = uuidv4()
    const expiresAt = new Date(Date.now() + this.parseJWTExpiry(this.REFRESH_TOKEN_EXPIRES_IN) * 1000)
    
    this.refreshTokens.set(refreshToken, { userId, expiresAt })
    
    // Clean up expired refresh tokens
    this.cleanupExpiredRefreshTokens()
    
    return refreshToken
  }

  /**
   * Validate refresh token
   */
  public validateRefreshToken(refreshToken: string): string | null {
    const tokenData = this.refreshTokens.get(refreshToken)
    
    if (!tokenData) {
      return null
    }

    if (new Date() > tokenData.expiresAt) {
      this.refreshTokens.delete(refreshToken)
      return null
    }

    return tokenData.userId
  }

  /**
   * Revoke refresh token
   */
  public revokeRefreshToken(refreshToken: string): boolean {
    return this.refreshTokens.delete(refreshToken)
  }

  /**
   * Hash password
   */
  public async hashPassword(password: string): Promise<string> {
    const saltRounds = 12
    return hash(password, saltRounds)
  }

  /**
   * Verify password
   */
  public async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return compare(password, hashedPassword)
  }

  /**
   * Change user password
   */
  public async changePassword(
    userId: string, 
    request: PasswordChangeRequest
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate request
      if (request.newPassword !== request.confirmPassword) {
        return {
          success: false,
          error: 'New password and confirmation do not match'
        }
      }

      if (request.newPassword.length < 8) {
        return {
          success: false,
          error: 'Password must be at least 8 characters long'
        }
      }

      // In a real application, you would:
      // 1. Get the user from database
      // 2. Verify current password
      // 3. Hash new password
      // 4. Update database
      // 5. Invalidate all refresh tokens

      return { success: true }

    } catch (error) {
      console.error('Password change failed:', error)
      return {
        success: false,
        error: 'Password change failed due to system error'
      }
    }
  }

  /**
   * Reset user password
   */
  public async resetPassword(request: PasswordResetRequest): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate request
      if (request.newPassword.length < 8) {
        return {
          success: false,
          error: 'Password must be at least 8 characters long'
        }
      }

      // In a real application, you would:
      // 1. Verify reset token
      // 2. Check if token is expired
      // 3. Hash new password
      // 4. Update database
      // 5. Invalidate reset token

      return { success: true }

    } catch (error) {
      console.error('Password reset failed:', error)
      return {
        success: false,
        error: 'Password reset failed due to system error'
      }
    }
  }

  /**
   * Check if user has required role
   */
  public hasRole(user: User, requiredRole: UserRole): boolean {
    const roleHierarchy = {
      [UserRole.CASHIER]: 1,
      [UserRole.MANAGER]: 2,
      [UserRole.ADMIN]: 3
    }

    return roleHierarchy[user.role] >= roleHierarchy[requiredRole]
  }

  /**
   * Check if user has any of the required roles
   */
  public hasAnyRole(user: User, requiredRoles: UserRole[]): boolean {
    return requiredRoles.some(role => this.hasRole(user, role))
  }

  /**
   * Get user permissions based on role
   */
  public getUserPermissions(user: User): string[] {
    const permissions: string[] = []

    // Basic permissions for all authenticated users
    permissions.push('auth:login', 'auth:logout', 'profile:read', 'profile:update')

    // Role-based permissions
    switch (user.role) {
      case UserRole.ADMIN:
        permissions.push(
          'users:create', 'users:read', 'users:update', 'users:delete',
          'system:settings', 'system:backup', 'system:restore',
          'license:manage', 'reports:all'
        )
        // Fall through to manager permissions
      case UserRole.MANAGER:
        permissions.push(
          'products:create', 'products:read', 'products:update', 'products:delete',
          'customers:create', 'customers:read', 'customers:update', 'customers:delete',
          'dealers:create', 'dealers:read', 'dealers:update', 'dealers:delete',
          'sales:create', 'sales:read', 'sales:update', 'sales:delete',
          'purchases:create', 'purchases:read', 'purchases:update', 'purchases:delete',
          'inventory:manage', 'stock:adjust', 'reports:basic'
        )
        // Fall through to cashier permissions
      case UserRole.CASHIER:
        permissions.push(
          'products:read',
          'customers:read',
          'sales:create', 'sales:read',
          'bills:print', 'payments:record'
        )
        break
    }

    return permissions
  }

  /**
   * Check if user has specific permission
   */
  public hasPermission(user: User, permission: string): boolean {
    const permissions = this.getUserPermissions(user)
    return permissions.includes(permission)
  }

  /**
   * Find user by username (mock implementation)
   */
  private async findUserByUsername(username: string): Promise<User | null> {
    // Mock users - in real app, this would query the database
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'admin',
        role: UserRole.ADMIN,
        name: 'System Administrator',
        email: 'admin@krushikendra.com',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      },
      {
        id: '2',
        username: 'manager',
        role: UserRole.MANAGER,
        name: 'Store Manager',
        email: 'manager@krushikendra.com',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      },
      {
        id: '3',
        username: 'cashier',
        role: UserRole.CASHIER,
        name: 'Store Cashier',
        email: 'cashier@krushikendra.com',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      }
    ]

    const user = mockUsers.find(u => u.username === username)
    if (!user) return null

    // Mock password hashing for demo
    user.password = await this.hashPassword('password123')
    return user
  }

  /**
   * Parse JWT expiry string to seconds
   */
  private parseJWTExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/)
    if (!match) return 24 * 60 * 60 // Default to 24 hours

    const value = parseInt(match[1])
    const unit = match[2]

    switch (unit) {
      case 's': return value
      case 'm': return value * 60
      case 'h': return value * 60 * 60
      case 'd': return value * 24 * 60 * 60
      default: return 24 * 60 * 60
    }
  }

  /**
   * Clean up expired refresh tokens
   */
  private cleanupExpiredRefreshTokens(): void {
    const now = new Date()
    
    for (const [token, data] of this.refreshTokens.entries()) {
      if (now > data.expiresAt) {
        this.refreshTokens.delete(token)
      }
    }
  }

  /**
   * Get active refresh tokens count
   */
  public getActiveRefreshTokensCount(): number {
    this.cleanupExpiredRefreshTokens()
    return this.refreshTokens.size
  }

  /**
   * Clear all refresh tokens (useful for testing)
   */
  public clearAllRefreshTokens(): void {
    this.refreshTokens.clear()
  }
}
