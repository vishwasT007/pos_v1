import { useState, useCallback, useMemo } from 'react';
import { 
  SettingsState, 
  CompanyInfo, 
  BusinessSettings, 
  UserAccount, 
  SystemSettings, 
  DisplaySettings, 
  NotificationSettings, 
  IntegrationSettings
} from '../types/settings.types';
import { 
  getDefaultSettings
} from '../data/sampleSettings';
import { 
  validateCompanyInfo, 
  validateBusinessSettings, 
  validateUserAccount, 
  validateSystemSettings, 
  validateNotificationSettings 
} from '../utils/settingsHelpers';

export const useSettings = () => {
  const [settings, setSettings] = useState<SettingsState>(() => ({
    ...getDefaultSettings(),
    isLoading: false,
    isSaving: false,
    error: null,
    activeTab: 'general'
  }));

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('username');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  // Memoized filtered and sorted users
  const filteredUsers = useMemo(() => {
    let users = [...settings.userAccounts];

    // Filter by search query
    if (searchQuery) {
      users = users.filter(user => 
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by role
    if (filterRole !== 'all') {
      users = users.filter(user => user.role.id === filterRole);
    }

    // Filter by status
    if (filterStatus !== 'all') {
      const isActive = filterStatus === 'active';
      users = users.filter(user => user.isActive === isActive);
    }

    // Sort users
    users.sort((a, b) => {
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

    return users;
  }, [settings.userAccounts, searchQuery, sortBy, sortOrder, filterRole, filterStatus]);

  // Tab management
  const setActiveTab = useCallback((tabId: string) => {
    setSettings(prev => ({ ...prev, activeTab: tabId }));
  }, []);

  // Company info management
  const updateCompanyInfo = useCallback((data: Partial<CompanyInfo>) => {
    setSettings(prev => ({
      ...prev,
      companyInfo: { ...prev.companyInfo, ...data }
    }));
  }, []);

  const saveCompanyInfo = useCallback(async (data: CompanyInfo) => {
    const validation = validateCompanyInfo(data);
    if (!validation.isValid) {
      setSettings(prev => ({ ...prev, error: validation.errors[0]?.message || 'Validation failed' }));
      return false;
    }

    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        companyInfo: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save company information',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // Business settings management
  const updateBusinessSettings = useCallback((data: Partial<BusinessSettings>) => {
    setSettings(prev => ({
      ...prev,
      businessSettings: { ...prev.businessSettings, ...data }
    }));
  }, []);

  const saveBusinessSettings = useCallback(async (data: BusinessSettings) => {
    const validation = validateBusinessSettings(data);
    if (!validation.isValid) {
      setSettings(prev => ({ ...prev, error: validation.errors[0]?.message || 'Validation failed' }));
      return false;
    }

    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        businessSettings: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save business settings',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // User management
  const addUser = useCallback(async (userData: Omit<UserAccount, 'id' | 'createdAt'>) => {
    const validation = validateUserAccount(userData as UserAccount);
    if (!validation.isValid) {
      setSettings(prev => ({ ...prev, error: validation.errors[0]?.message || 'Validation failed' }));
      return false;
    }

    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUser: UserAccount = {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };

      setSettings(prev => ({
        ...prev,
        userAccounts: [...prev.userAccounts, newUser],
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to add user',
        isSaving: false
      }));
      return false;
    }
  }, []);

  const updateUser = useCallback(async (userId: string, userData: Partial<UserAccount>) => {
    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        userAccounts: prev.userAccounts.map(user => 
          user.id === userId ? { ...user, ...userData } : user
        ),
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to update user',
        isSaving: false
      }));
      return false;
    }
  }, []);

  const deleteUser = useCallback(async (userId: string) => {
    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        userAccounts: prev.userAccounts.filter(user => user.id !== userId),
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to delete user',
        isSaving: false
      }));
      return false;
    }
  }, []);

  const toggleUserStatus = useCallback(async (userId: string) => {
    setSettings(prev => ({
      ...prev,
      userAccounts: prev.userAccounts.map(user => 
        user.id === userId ? { ...user, isActive: !user.isActive } : user
      )
    }));
  }, []);

  // System settings management
  const updateSystemSettings = useCallback((data: Partial<SystemSettings>) => {
    setSettings(prev => ({
      ...prev,
      systemSettings: { ...prev.systemSettings, ...data }
    }));
  }, []);

  const saveSystemSettings = useCallback(async (data: SystemSettings) => {
    const validation = validateSystemSettings(data);
    if (!validation.isValid) {
      setSettings(prev => ({ ...prev, error: validation.errors[0]?.message || 'Validation failed' }));
      return false;
    }

    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        systemSettings: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save system settings',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // Display settings management
  const updateDisplaySettings = useCallback((data: Partial<DisplaySettings>) => {
    setSettings(prev => ({
      ...prev,
      displaySettings: { ...prev.displaySettings, ...data }
    }));
  }, []);

  const saveDisplaySettings = useCallback(async (data: DisplaySettings) => {
    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        displaySettings: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save display settings',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // Notification settings management
  const updateNotificationSettings = useCallback((data: Partial<NotificationSettings>) => {
    setSettings(prev => ({
      ...prev,
      notificationSettings: { ...prev.notificationSettings, ...data }
    }));
  }, []);

  const saveNotificationSettings = useCallback(async (data: NotificationSettings) => {
    const validation = validateNotificationSettings(data);
    if (!validation.isValid) {
      setSettings(prev => ({ ...prev, error: validation.errors[0]?.message || 'Validation failed' }));
      return false;
    }

    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        notificationSettings: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save notification settings',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // Integration settings management
  const updateIntegrationSettings = useCallback((data: Partial<IntegrationSettings>) => {
    setSettings(prev => ({
      ...prev,
      integrationSettings: { ...prev.integrationSettings, ...data }
    }));
  }, []);

  const saveIntegrationSettings = useCallback(async (data: IntegrationSettings) => {
    setSettings(prev => ({ ...prev, isSaving: true, error: null }));
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettings(prev => ({
        ...prev,
        integrationSettings: data,
        isSaving: false
      }));
      
      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to save integration settings',
        isSaving: false
      }));
      return false;
    }
  }, []);

  // General operations
  const clearError = useCallback(() => {
    setSettings(prev => ({ ...prev, error: null }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      ...getDefaultSettings()
    }));
  }, []);

  const exportSettings = useCallback(() => {
    const exportData = {
      companyInfo: settings.companyInfo,
      businessSettings: settings.businessSettings,
      systemSettings: settings.systemSettings,
      displaySettings: settings.displaySettings,
      notificationSettings: settings.notificationSettings,
      integrationSettings: settings.integrationSettings
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'krushi-kendra-settings.json';
    link.click();
    URL.revokeObjectURL(url);
  }, [settings]);

  const importSettings = useCallback(async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      // Validate imported data
      if (!data.companyInfo || !data.businessSettings) {
        throw new Error('Invalid settings file format');
      }

      setSettings(prev => ({
        ...prev,
        companyInfo: { ...prev.companyInfo, ...data.companyInfo },
        businessSettings: { ...prev.businessSettings, ...data.businessSettings },
        systemSettings: { ...prev.systemSettings, ...data.systemSettings },
        displaySettings: { ...prev.displaySettings, ...data.displaySettings },
        notificationSettings: { ...prev.notificationSettings, ...data.notificationSettings },
        integrationSettings: { ...prev.integrationSettings, ...data.integrationSettings }
      }));

      return true;
    } catch (error) {
      setSettings(prev => ({
        ...prev,
        error: 'Failed to import settings file'
      }));
      return false;
    }
  }, []);

  return {
    // State
    settings,
    filteredUsers,
    searchQuery,
    sortBy,
    sortOrder,
    filterRole,
    filterStatus,
    
    // Actions
    setActiveTab,
    setSearchQuery,
    setSortBy,
    setSortOrder,
    setFilterRole,
    setFilterStatus,
    
    // Company info
    updateCompanyInfo,
    saveCompanyInfo,
    
    // Business settings
    updateBusinessSettings,
    saveBusinessSettings,
    
    // User management
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    
    // System settings
    updateSystemSettings,
    saveSystemSettings,
    
    // Display settings
    updateDisplaySettings,
    saveDisplaySettings,
    
    // Notification settings
    updateNotificationSettings,
    saveNotificationSettings,
    
    // Integration settings
    updateIntegrationSettings,
    saveIntegrationSettings,
    
    // General operations
    clearError,
    resetToDefaults,
    exportSettings,
    importSettings
  };
};
