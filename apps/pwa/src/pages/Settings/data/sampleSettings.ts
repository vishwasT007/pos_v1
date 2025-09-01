import { 
  CompanyInfo, 
  BusinessSettings, 
  UserAccount, 
  UserRole, 
  Permission, 
  SystemSettings, 
  DisplaySettings, 
  NotificationSettings, 
  IntegrationSettings 
} from '../types/settings.types';

export const defaultCompanyInfo: CompanyInfo = {
  name: 'Krushi Kendra',
  address: '123 Main Street',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
  phone: '+91-22-1234-5678',
  email: 'info@krushikendra.com',
  website: 'www.krushikendra.com',
  gstin: '27ABCDE1234F1Z5',
  pan: 'ABCDE1234F',
  logo: '/logo.png'
};

export const defaultBusinessSettings: BusinessSettings = {
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  dateFormat: 'DD/MM/YYYY',
  fiscalYearStart: '01/04',
  businessHours: {
    start: '09:00',
    end: '18:00',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },
  taxSettings: {
    gstEnabled: true,
    gstRate: 18,
    cgstRate: 9,
    sgstRate: 9,
    igstRate: 18
  },
  invoiceSettings: {
    prefix: 'INV',
    nextNumber: 1001,
    terms: 'Payment due within 30 days',
    footer: 'Thank you for your business!'
  }
};

export const defaultPermissions: Permission[] = [
  { id: '1', name: 'View Products', description: 'Can view product information', resource: 'products', action: 'read' },
  { id: '2', name: 'Edit Products', description: 'Can edit product information', resource: 'products', action: 'write' },
  { id: '3', name: 'Delete Products', description: 'Can delete products', resource: 'products', action: 'delete' },
  { id: '4', name: 'View Sales', description: 'Can view sales information', resource: 'sales', action: 'read' },
  { id: '5', name: 'Create Sales', description: 'Can create sales orders', resource: 'sales', action: 'write' },
  { id: '6', name: 'View Reports', description: 'Can view reports', resource: 'reports', action: 'read' },
  { id: '7', name: 'Manage Users', description: 'Can manage user accounts', resource: 'users', action: 'admin' },
  { id: '8', name: 'System Settings', description: 'Can modify system settings', resource: 'system', action: 'admin' }
];

export const defaultUserRoles: UserRole[] = [
  {
    id: '1',
    name: 'Super Admin',
    description: 'Full system access with all permissions',
    permissions: defaultPermissions,
    isSystem: true
  },
  {
    id: '2',
    name: 'Manager',
    description: 'Can manage products, sales, and view reports',
    permissions: defaultPermissions.filter(p => ['1', '2', '4', '5', '6'].includes(p.id)),
    isSystem: false
  },
  {
    id: '3',
    name: 'Cashier',
    description: 'Can process sales and view basic information',
    permissions: defaultPermissions.filter(p => ['1', '4', '5'].includes(p.id)),
    isSystem: false
  },
  {
    id: '4',
    name: 'Viewer',
    description: 'Read-only access to view information',
    permissions: defaultPermissions.filter(p => ['1', '4', '6'].includes(p.id)),
    isSystem: false
  }
];

export const defaultUserAccounts: UserAccount[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@krushikendra.com',
    fullName: 'System Administrator',
    role: defaultUserRoles[0],
    isActive: true,
    lastLogin: new Date().toISOString(),
    permissions: defaultPermissions,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    username: 'manager',
    email: 'manager@krushikendra.com',
    fullName: 'Store Manager',
    role: defaultUserRoles[1],
    isActive: true,
    lastLogin: new Date().toISOString(),
    permissions: defaultUserRoles[1].permissions,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    username: 'cashier1',
    email: 'cashier1@krushikendra.com',
    fullName: 'Cashier One',
    role: defaultUserRoles[2],
    isActive: true,
    lastLogin: new Date().toISOString(),
    permissions: defaultUserRoles[2].permissions,
    createdAt: new Date().toISOString()
  }
];

export const defaultSystemSettings: SystemSettings = {
  backup: {
    autoBackup: true,
    backupFrequency: 'daily',
    backupTime: '02:00',
    retentionDays: 30,
    cloudBackup: true
  },
  restore: {
    lastBackup: new Date().toISOString(),
    backupLocation: '/backups',
    restoreHistory: []
  },
  licensing: {
    licenseKey: 'KK-2024-PREMIUM-12345',
    licenseType: 'premium',
    expiryDate: '2025-12-31',
    isActive: true,
    maxUsers: 10,
    maxCounters: 5
  },
  hardware: {
    fingerprint: 'abc123def456ghi789',
    deviceId: 'DEV-001',
    lastVerified: new Date().toISOString(),
    verificationStatus: 'valid'
  }
};

export const defaultDisplaySettings: DisplaySettings = {
  theme: 'light',
  language: 'en',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '24h',
  numberFormat: 'indian',
  decimalPlaces: 2,
  showNotifications: true,
  showAnimations: true
};

export const defaultNotificationSettings: NotificationSettings = {
  email: {
    enabled: true,
    smtp: {
      host: 'smtp.gmail.com',
      port: 587,
      username: 'notifications@krushikendra.com',
      password: '',
      secure: false
    },
    notifications: {
      lowStock: true,
      duePayments: true,
      newOrders: true,
      systemAlerts: true
    }
  },
  sms: {
    enabled: false,
    provider: 'twilio',
    apiKey: '',
    notifications: {
      lowStock: false,
      duePayments: false,
      newOrders: false
    }
  },
  push: {
    enabled: true,
    notifications: {
      lowStock: true,
      duePayments: true,
      newOrders: true,
      systemAlerts: true
    }
  }
};

export const defaultIntegrationSettings: IntegrationSettings = {
  googleDrive: {
    enabled: false,
    clientId: '',
    clientSecret: '',
    refreshToken: '',
    folderId: '',
    lastSync: ''
  },
  externalApis: {
    weather: {
      enabled: false,
      apiKey: ''
    },
    sms: {
      enabled: false,
      apiKey: ''
    },
    payment: {
      enabled: false,
      apiKey: ''
    }
  }
};

export const getDefaultSettings = () => ({
  companyInfo: defaultCompanyInfo,
  businessSettings: defaultBusinessSettings,
  userAccounts: defaultUserAccounts,
  userRoles: defaultUserRoles,
  systemSettings: defaultSystemSettings,
  displaySettings: defaultDisplaySettings,
  notificationSettings: defaultNotificationSettings,
  integrationSettings: defaultIntegrationSettings
});

export const getSettingsByCategory = (category: string) => {
  switch (category) {
    case 'general':
      return {
        companyInfo: defaultCompanyInfo,
        businessSettings: defaultBusinessSettings
      };
    case 'users':
      return {
        userAccounts: defaultUserAccounts,
        userRoles: defaultUserRoles
      };
    case 'system':
      return {
        systemSettings: defaultSystemSettings
      };
    case 'display':
      return {
        displaySettings: defaultDisplaySettings
      };
    case 'notifications':
      return {
        notificationSettings: defaultNotificationSettings
      };
    case 'integrations':
      return {
        integrationSettings: defaultIntegrationSettings
      };
    default:
      return getDefaultSettings();
  }
};
