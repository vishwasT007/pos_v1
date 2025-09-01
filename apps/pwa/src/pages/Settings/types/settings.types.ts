export interface CompanyInfo {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website?: string;
  gstin: string;
  pan: string;
  logo?: string;
}

export interface BusinessSettings {
  currency: string;
  timezone: string;
  dateFormat: string;
  fiscalYearStart: string;
  businessHours: {
    start: string;
    end: string;
    days: string[];
  };
  taxSettings: {
    gstEnabled: boolean;
    gstRate: number;
    cgstRate: number;
    sgstRate: number;
    igstRate: number;
  };
  invoiceSettings: {
    prefix: string;
    nextNumber: number;
    terms: string;
    footer: string;
  };
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
  permissions: Permission[];
  createdAt: string;
}

export interface UserRole {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  isSystem: boolean;
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

export interface RestoreRecord {
  id: string;
  timestamp: string;
  filename: string;
  size: number;
  status: 'success' | 'failed' | 'in_progress';
  notes?: string;
}

export interface SystemSettings {
  backup: {
    autoBackup: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    backupTime: string;
    retentionDays: number;
    cloudBackup: boolean;
  };
  restore: {
    lastBackup?: string;
    backupLocation: string;
    restoreHistory: RestoreRecord[];
  };
  licensing: {
    licenseKey: string;
    licenseType: 'trial' | 'basic' | 'premium' | 'enterprise';
    expiryDate: string;
    isActive: boolean;
    maxUsers: number;
    maxCounters: number;
  };
  hardware: {
    fingerprint: string;
    deviceId: string;
    lastVerified: string;
    verificationStatus: 'valid' | 'invalid' | 'pending';
  };
}

export interface DisplaySettings {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  numberFormat: 'indian' | 'international';
  decimalPlaces: number;
  showNotifications: boolean;
  showAnimations: boolean;
}

export interface NotificationSettings {
  email: {
    enabled: boolean;
    smtp: {
      host: string;
      port: number;
      username: string;
      password: string;
      secure: boolean;
    };
    notifications: {
      lowStock: boolean;
      duePayments: boolean;
      newOrders: boolean;
      systemAlerts: boolean;
    };
  };
  sms: {
    enabled: boolean;
    provider: string;
    apiKey: string;
    notifications: {
      lowStock: boolean;
      duePayments: boolean;
      newOrders: boolean;
    };
  };
  push: {
    enabled: boolean;
    notifications: {
      lowStock: boolean;
      duePayments: boolean;
      newOrders: boolean;
      systemAlerts: boolean;
    };
  };
}

export interface IntegrationSettings {
  googleDrive: {
    enabled: boolean;
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    folderId: string;
    lastSync: string;
  };
  externalApis: {
    weather: {
      enabled: boolean;
      apiKey: string;
    };
    sms: {
      enabled: boolean;
      apiKey: string;
    };
    payment: {
      enabled: boolean;
      apiKey: string;
    };
  };
}

export interface SettingsState {
  companyInfo: CompanyInfo;
  businessSettings: BusinessSettings;
  userAccounts: UserAccount[];
  userRoles: UserRole[];
  systemSettings: SystemSettings;
  displaySettings: DisplaySettings;
  notificationSettings: NotificationSettings;
  integrationSettings: IntegrationSettings;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  activeTab: string;
}

export interface SettingsTab {
  id: string;
  label: string;
  icon: string;
  description: string;
  component: string;
}

export const SETTINGS_TABS: SettingsTab[] = [
  {
    id: 'general',
    label: 'General',
    icon: 'Building',
    description: 'Company information and business settings',
    component: 'GeneralSettings'
  },
  {
    id: 'users',
    label: 'Users',
    icon: 'Users',
    description: 'User accounts and role management',
    component: 'UserManagement'
  },
  {
    id: 'system',
    label: 'System',
    icon: 'Settings',
    description: 'System configuration and licensing',
    component: 'SystemSettings'
  },
  {
    id: 'display',
    label: 'Display',
    icon: 'Monitor',
    description: 'Theme, language, and display preferences',
    component: 'DisplaySettings'
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'Bell',
    description: 'Email, SMS, and push notification settings',
    component: 'NotificationSettings'
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: 'Link',
    description: 'External service integrations',
    component: 'IntegrationSettings'
  }
];

export interface ValidationError {
  field: string;
  message: string;
}

export interface SettingsValidation {
  isValid: boolean;
  errors: ValidationError[];
}
