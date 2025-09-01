import React, { useState } from 'react';
import { Settings, Save, Edit3, Database, Key, Cpu, Cloud, HardDrive, Shield, AlertTriangle } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { SystemSettings as SystemSettingsType } from '../types/settings.types';

const SystemSettings: React.FC = () => {
  const {
    settings,
    saveSystemSettings
  } = useSettings();

  const [editing, setEditing] = useState(false);
  const [systemForm, setSystemForm] = useState<SystemSettingsType>(settings.systemSettings);

  const handleSave = async () => {
    const success = await saveSystemSettings(systemForm);
    if (success) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setSystemForm(settings.systemSettings);
    setEditing(false);
  };

  const getLicenseStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <Shield className="w-3 h-3 mr-1" />
        Active
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <AlertTriangle className="w-3 h-3 mr-1" />
        Expired
      </span>
    );
  };

  const getVerificationStatusBadge = (status: string) => {
    const colors = {
      'valid': 'bg-green-100 text-green-800',
      'invalid': 'bg-red-100 text-red-800',
      'pending': 'bg-yellow-100 text-yellow-800'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
        <Shield className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">System Settings</h3>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Edit3 className="w-4 h-4" />
            Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleCancel}
              className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Backup Settings */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-green-600" />
            <h4 className="text-md font-medium text-gray-900">Backup & Restore</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="autoBackup"
                  checked={systemForm.backup.autoBackup}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    backup: {
                      ...systemForm.backup,
                      autoBackup: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="autoBackup" className="ml-2 block text-sm text-gray-900">
                  Enable Automatic Backup
                </label>
              </div>
              
              {systemForm.backup.autoBackup && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Frequency
                    </label>
                    <select
                      value={systemForm.backup.backupFrequency}
                      onChange={(e) => setSystemForm({
                        ...systemForm,
                        backup: {
                          ...systemForm.backup,
                          backupFrequency: e.target.value as 'daily' | 'weekly' | 'monthly'
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Time
                    </label>
                    <input
                      type="time"
                      value={systemForm.backup.backupTime}
                      onChange={(e) => setSystemForm({
                        ...systemForm,
                        backup: {
                          ...systemForm.backup,
                          backupTime: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Retention (Days)
                    </label>
                    <input
                      type="number"
                      value={systemForm.backup.retentionDays}
                      onChange={(e) => setSystemForm({
                        ...systemForm,
                        backup: {
                          ...systemForm.backup,
                          retentionDays: parseInt(e.target.value) || 30
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="1"
                      max="365"
                    />
                  </div>
                </div>
              )}
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="cloudBackup"
                  checked={systemForm.backup.cloudBackup}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    backup: {
                      ...systemForm.backup,
                      cloudBackup: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="cloudBackup" className="ml-2 block text-sm text-gray-900">
                  Enable Cloud Backup (Google Drive)
                </label>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Backup Location
                </label>
                <input
                  type="text"
                  value={systemForm.restore.backupLocation}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    restore: {
                      ...systemForm.restore,
                      backupLocation: e.target.value
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="/backups"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Auto Backup</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.backup.autoBackup ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              
              {settings.systemSettings.backup.autoBackup && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Frequency</label>
                    <p className="text-sm text-gray-900 capitalize">
                      {settings.systemSettings.backup.backupFrequency}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Time</label>
                    <p className="text-sm text-gray-900">
                      {settings.systemSettings.backup.backupTime}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Retention</label>
                    <p className="text-sm text-gray-900">
                      {settings.systemSettings.backup.retentionDays} days
                    </p>
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Cloud Backup</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.backup.cloudBackup ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Last Backup</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.restore.lastBackup 
                    ? new Date(settings.systemSettings.restore.lastBackup).toLocaleString()
                    : 'Never'
                  }
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Backup Location</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.restore.backupLocation}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Licensing */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Key className="w-6 h-6 text-yellow-600" />
            <h4 className="text-md font-medium text-gray-900">Licensing</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  License Key
                </label>
                <input
                  type="text"
                  value={systemForm.licensing.licenseKey}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    licensing: {
                      ...systemForm.licensing,
                      licenseKey: e.target.value
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter license key"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  License Type
                </label>
                <select
                  value={systemForm.licensing.licenseType}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    licensing: {
                      ...systemForm.licensing,
                      licenseType: e.target.value as 'trial' | 'basic' | 'premium' | 'enterprise'
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="trial">Trial</option>
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={systemForm.licensing.expiryDate}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    licensing: {
                      ...systemForm.licensing,
                      expiryDate: e.target.value
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Users
                </label>
                <input
                  type="number"
                  value={systemForm.licensing.maxUsers}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    licensing: {
                      ...systemForm.licensing,
                      maxUsers: parseInt(e.target.value) || 1
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Counters
                </label>
                <input
                  type="number"
                  value={systemForm.licensing.maxCounters}
                  onChange={(e) => setSystemForm({
                    ...systemForm,
                    licensing: {
                      ...systemForm.licensing,
                      maxCounters: parseInt(e.target.value) || 1
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">License Key</label>
                <p className="text-sm text-gray-900 font-mono">
                  {settings.systemSettings.licensing.licenseKey}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">License Type</label>
                <p className="text-sm text-gray-900 capitalize">
                  {settings.systemSettings.licensing.licenseType}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                {getLicenseStatusBadge(settings.systemSettings.licensing.isActive)}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Expiry Date</label>
                <p className="text-sm text-gray-900">
                  {new Date(settings.systemSettings.licensing.expiryDate).toLocaleDateString()}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Max Users</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.licensing.maxUsers}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Max Counters</label>
                <p className="text-sm text-gray-900">
                  {settings.systemSettings.licensing.maxCounters}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hardware Information */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Cpu className="w-6 h-6 text-purple-600" />
            <h4 className="text-md font-medium text-gray-900">Hardware Information</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Device ID</label>
              <p className="text-sm text-gray-900 font-mono">
                {settings.systemSettings.hardware.deviceId}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Verification Status</label>
              {getVerificationStatusBadge(settings.systemSettings.hardware.verificationStatus)}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Last Verified</label>
              <p className="text-sm text-gray-900">
                {new Date(settings.systemSettings.hardware.lastVerified).toLocaleString()}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Hardware Fingerprint</label>
              <p className="text-sm text-gray-900 font-mono text-xs break-all">
                {settings.systemSettings.hardware.fingerprint}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Quick Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Database className="w-4 h-4" />
            Create Backup Now
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <HardDrive className="w-4 h-4" />
            Restore from Backup
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Cloud className="w-4 h-4" />
            Sync with Cloud
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
