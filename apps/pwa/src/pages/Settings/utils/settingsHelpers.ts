import { 
  CompanyInfo, 
  BusinessSettings, 
  UserAccount, 
  SystemSettings, 
  NotificationSettings, 
  ValidationError,
  SettingsValidation
} from '../types/settings.types';

// Validation functions
export const validateCompanyInfo = (data: CompanyInfo): SettingsValidation => {
  const errors: ValidationError[] = [];

  if (!data.name?.trim()) {
    errors.push({ field: 'name', message: 'Company name is required' });
  }

  if (!data.address?.trim()) {
    errors.push({ field: 'address', message: 'Address is required' });
  }

  if (!data.city?.trim()) {
    errors.push({ field: 'city', message: 'City is required' });
  }

  if (!data.state?.trim()) {
    errors.push({ field: 'state', message: 'State is required' });
  }

  if (!data.pincode?.trim()) {
    errors.push({ field: 'pincode', message: 'Pincode is required' });
  }

  if (!data.phone?.trim()) {
    errors.push({ field: 'phone', message: 'Phone number is required' });
  }

  if (!data.email?.trim()) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!isValidEmail(data.email)) {
    errors.push({ field: 'email', message: 'Invalid email format' });
  }

  if (!data.gstin?.trim()) {
    errors.push({ field: 'gstin', message: 'GSTIN is required' });
  } else if (!isValidGSTIN(data.gstin)) {
    errors.push({ field: 'gstin', message: 'Invalid GSTIN format' });
  }

  if (!data.pan?.trim()) {
    errors.push({ field: 'pan', message: 'PAN is required' });
  } else if (!isValidPAN(data.pan)) {
    errors.push({ field: 'pan', message: 'Invalid PAN format' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateBusinessSettings = (data: BusinessSettings): SettingsValidation => {
  const errors: ValidationError[] = [];

  if (!data.currency?.trim()) {
    errors.push({ field: 'currency', message: 'Currency is required' });
  }

  if (!data.timezone?.trim()) {
    errors.push({ field: 'timezone', message: 'Timezone is required' });
  }

  if (!data.dateFormat?.trim()) {
    errors.push({ field: 'dateFormat', message: 'Date format is required' });
  }

  if (data.taxSettings.gstEnabled) {
    if (data.taxSettings.gstRate <= 0) {
      errors.push({ field: 'gstRate', message: 'GST rate must be greater than 0' });
    }
    if (data.taxSettings.cgstRate <= 0) {
      errors.push({ field: 'cgstRate', message: 'CGST rate must be greater than 0' });
    }
    if (data.taxSettings.sgstRate <= 0) {
      errors.push({ field: 'sgstRate', message: 'SGST rate must be greater than 0' });
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateUserAccount = (data: UserAccount): SettingsValidation => {
  const errors: ValidationError[] = [];

  if (!data.username?.trim()) {
    errors.push({ field: 'username', message: 'Username is required' });
  }

  if (!data.email?.trim()) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!isValidEmail(data.email)) {
    errors.push({ field: 'email', message: 'Invalid email format' });
  }

  if (!data.fullName?.trim()) {
    errors.push({ field: 'fullName', message: 'Full name is required' });
  }

  if (!data.role?.id) {
    errors.push({ field: 'role', message: 'User role is required' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateSystemSettings = (data: SystemSettings): SettingsValidation => {
  const errors: ValidationError[] = [];

  if (data.backup.autoBackup) {
    if (!data.backup.backupTime?.trim()) {
      errors.push({ field: 'backupTime', message: 'Backup time is required when auto-backup is enabled' });
    }
    if (data.backup.retentionDays <= 0) {
      errors.push({ field: 'retentionDays', message: 'Retention days must be greater than 0' });
    }
  }

  if (!data.licensing.licenseKey?.trim()) {
    errors.push({ field: 'licenseKey', message: 'License key is required' });
  }

  if (data.licensing.maxUsers <= 0) {
    errors.push({ field: 'maxUsers', message: 'Maximum users must be greater than 0' });
  }

  if (data.licensing.maxCounters <= 0) {
    errors.push({ field: 'maxCounters', message: 'Maximum counters must be greater than 0' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateNotificationSettings = (data: NotificationSettings): SettingsValidation => {
  const errors: ValidationError[] = [];

  if (data.email.enabled) {
    if (!data.email.smtp.host?.trim()) {
      errors.push({ field: 'smtpHost', message: 'SMTP host is required when email is enabled' });
    }
    if (!data.email.smtp.username?.trim()) {
      errors.push({ field: 'smtpUsername', message: 'SMTP username is required when email is enabled' });
    }
    if (data.email.smtp.port <= 0) {
      errors.push({ field: 'smtpPort', message: 'SMTP port must be greater than 0' });
    }
  }

  if (data.sms.enabled && !data.sms.apiKey?.trim()) {
    errors.push({ field: 'smsApiKey', message: 'SMS API key is required when SMS is enabled' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Utility functions
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidGSTIN = (gstin: string): boolean => {
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(gstin);
};

export const isValidPAN = (pan: string): boolean => {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan);
};

export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

export const isValidPincode = (pincode: string): boolean => {
  const pincodeRegex = /^[0-9]{6}$/;
  return pincodeRegex.test(pincode);
};

// Formatting functions
export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (date: string | Date, format: string = 'DD/MM/YYYY'): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Invalid Date';

  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();

  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    default:
      return `${day}/${month}/${year}`;
  }
};

export const formatTime = (time: string, format: '12h' | '24h' = '24h'): string => {
  if (format === '24h') return time;
  
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  
  return `${displayHour}:${minutes} ${ampm}`;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Data processing functions
export const filterUsersByRole = (users: UserAccount[], roleId: string): UserAccount[] => {
  return users.filter(user => user.role.id === roleId);
};

export const filterUsersByStatus = (users: UserAccount[], isActive: boolean): UserAccount[] => {
  return users.filter(user => user.isActive === isActive);
};

export const searchUsers = (users: UserAccount[], query: string): UserAccount[] => {
  const lowerQuery = query.toLowerCase();
  return users.filter(user => 
    user.username.toLowerCase().includes(lowerQuery) ||
    user.email.toLowerCase().includes(lowerQuery) ||
    user.fullName.toLowerCase().includes(lowerQuery)
  );
};

export const sortUsers = (users: UserAccount[], sortBy: string, sortOrder: 'asc' | 'desc' = 'asc'): UserAccount[] => {
  return [...users].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortBy) {
      case 'username':
        aValue = a.username.toLowerCase();
        bValue = b.username.toLowerCase();
        break;
      case 'email':
        aValue = a.email.toLowerCase();
        bValue = b.email.toLowerCase();
        break;
      case 'fullName':
        aValue = a.fullName.toLowerCase();
        bValue = b.fullName.toLowerCase();
        break;
      case 'lastLogin':
        aValue = new Date(a.lastLogin || 0);
        bValue = new Date(b.lastLogin || 0);
        break;
      case 'createdAt':
        aValue = new Date(a.createdAt);
        bValue = new Date(b.createdAt);
        break;
      default:
        aValue = a.username.toLowerCase();
        bValue = b.username.toLowerCase();
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });
};

// Export functions
export const exportSettingsToJSON = (settings: any): string => {
  return JSON.stringify(settings, null, 2);
};

export const exportSettingsToCSV = (_settings: any): string => {
  // Implementation for CSV export
  return '';
};

// Backup and restore helpers
export const generateBackupFileName = (): string => {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-').split('T')[0];
  return `krushi-kendra-backup-${timestamp}.json`;
};

export const validateBackupFile = (fileContent: any): boolean => {
  try {
    const requiredKeys = ['companyInfo', 'businessSettings', 'userAccounts', 'systemSettings'];
    return requiredKeys.every(key => fileContent.hasOwnProperty(key));
  } catch {
    return false;
  }
};

// Hardware fingerprinting helpers
export const generateDeviceFingerprint = (): string => {
  // This would typically use browser/device characteristics
  // For now, return a mock fingerprint
  return 'mock-fingerprint-' + Math.random().toString(36).substr(2, 9);
};

export const validateLicenseKey = (licenseKey: string): boolean => {
  // Basic validation - in production this would check against a server
  const licenseRegex = /^KK-\d{4}-[A-Z]+-\d{5}$/;
  return licenseRegex.test(licenseKey);
};

// Debounce utility
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle utility
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};
