import React, { useState } from 'react';
import { Link, Save, Edit3, Cloud, Key, RefreshCw, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { IntegrationSettings as IntegrationSettingsType } from '../types/settings.types';

const IntegrationSettings: React.FC = () => {
  const {
    settings,
    saveIntegrationSettings
  } = useSettings();

  const [editing, setEditing] = useState(false);
  const [integrationForm, setIntegrationForm] = useState<IntegrationSettingsType>(settings.integrationSettings);

  const handleSave = async () => {
    const success = await saveIntegrationSettings(integrationForm);
    if (success) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setIntegrationForm(settings.integrationSettings);
    setEditing(false);
  };

  const getStatusBadge = (enabled: boolean) => {
    return enabled ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="w-3 h-3 mr-1" />
        Connected
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <XCircle className="w-3 h-3 mr-1" />
        Disconnected
      </span>
    );
  };

  const getSyncStatusBadge = (lastSync: string) => {
    if (!lastSync) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Never
        </span>
      );
    }

    const lastSyncDate = new Date(lastSync);
    const now = new Date();
    const diffInHours = (now.getTime() - lastSyncDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Just now
        </span>
      );
    } else if (diffInHours < 24) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {Math.floor(diffInHours)}h ago
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          {Math.floor(diffInHours / 24)}d ago
        </span>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Integration Settings</h3>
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

      {/* Google Drive Integration */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Cloud className="w-6 h-6 text-blue-600" />
            <h4 className="text-md font-medium text-gray-900">Google Drive Integration</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="googleDriveEnabled"
                  checked={integrationForm.googleDrive.enabled}
                  onChange={(e) => setIntegrationForm({
                    ...integrationForm,
                    googleDrive: {
                      ...integrationForm.googleDrive,
                      enabled: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="googleDriveEnabled" className="ml-2 block text-sm text-gray-900">
                  Enable Google Drive Integration
                </label>
              </div>
              
              {integrationForm.googleDrive.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Client ID
                    </label>
                    <input
                      type="text"
                      value={integrationForm.googleDrive.clientId}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        googleDrive: {
                          ...integrationForm.googleDrive,
                          clientId: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Google Client ID"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Client Secret
                    </label>
                    <input
                      type="password"
                      value={integrationForm.googleDrive.clientSecret}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        googleDrive: {
                          ...integrationForm.googleDrive,
                          clientSecret: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Google Client Secret"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Refresh Token
                    </label>
                    <input
                      type="password"
                      value={integrationForm.googleDrive.refreshToken}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        googleDrive: {
                          ...integrationForm.googleDrive,
                          refreshToken: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Refresh Token"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Folder ID
                    </label>
                    <input
                      type="text"
                      value={integrationForm.googleDrive.folderId}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        googleDrive: {
                          ...integrationForm.googleDrive,
                          folderId: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Google Drive Folder ID"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                {getStatusBadge(settings.integrationSettings.googleDrive.enabled)}
              </div>
              
              {settings.integrationSettings.googleDrive.enabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Last Sync</label>
                    {getSyncStatusBadge(settings.integrationSettings.googleDrive.lastSync)}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Folder ID</label>
                    <p className="text-sm text-gray-900 font-mono">
                      {settings.integrationSettings.googleDrive.folderId || 'Not set'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* External APIs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Key className="w-6 h-6 text-green-600" />
            <h4 className="text-md font-medium text-gray-900">External APIs</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              {/* Weather API */}
              <div className="border-b pb-6">
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="weatherEnabled"
                    checked={integrationForm.externalApis.weather.enabled}
                    onChange={(e) => setIntegrationForm({
                      ...integrationForm,
                      externalApis: {
                        ...integrationForm.externalApis,
                        weather: {
                          ...integrationForm.externalApis.weather,
                          enabled: e.target.checked
                        }
                      }
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="weatherEnabled" className="ml-2 block text-sm font-medium text-gray-900">
                    Weather API Integration
                  </label>
                </div>
                
                {integrationForm.externalApis.weather.enabled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={integrationForm.externalApis.weather.apiKey}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        externalApis: {
                          ...integrationForm.externalApis,
                          weather: {
                            ...integrationForm.externalApis.weather,
                            apiKey: e.target.value
                          }
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Weather API Key"
                    />
                  </div>
                )}
              </div>
              
              {/* SMS API */}
              <div className="border-b pb-6">
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="smsApiEnabled"
                    checked={integrationForm.externalApis.sms.enabled}
                    onChange={(e) => setIntegrationForm({
                      ...integrationForm,
                      externalApis: {
                        ...integrationForm.externalApis,
                        sms: {
                          ...integrationForm.externalApis.sms,
                          enabled: e.target.checked
                        }
                      }
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="smsApiEnabled" className="ml-2 block text-sm font-medium text-gray-900">
                    SMS API Integration
                  </label>
                </div>
                
                {integrationForm.externalApis.sms.enabled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={integrationForm.externalApis.sms.apiKey}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        externalApis: {
                          ...integrationForm.externalApis,
                          sms: {
                            ...integrationForm.externalApis.sms,
                            apiKey: e.target.value
                          }
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter SMS API Key"
                    />
                  </div>
                )}
              </div>
              
              {/* Payment API */}
              <div>
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="paymentApiEnabled"
                    checked={integrationForm.externalApis.payment.enabled}
                    onChange={(e) => setIntegrationForm({
                      ...integrationForm,
                      externalApis: {
                        ...integrationForm.externalApis,
                        payment: {
                          ...integrationForm.externalApis.payment,
                          enabled: e.target.checked
                        }
                      }
                    })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="paymentApiEnabled" className="ml-2 block text-sm font-medium text-gray-900">
                    Payment Gateway Integration
                  </label>
                </div>
                
                {integrationForm.externalApis.payment.enabled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={integrationForm.externalApis.payment.apiKey}
                      onChange={(e) => setIntegrationForm({
                        ...integrationForm,
                        externalApis: {
                          ...integrationForm.externalApis,
                          payment: {
                            ...integrationForm.externalApis.payment,
                            apiKey: e.target.value
                          }
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter Payment API Key"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Weather API</label>
                  {getStatusBadge(settings.integrationSettings.externalApis.weather.enabled)}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">SMS API</label>
                  {getStatusBadge(settings.integrationSettings.externalApis.sms.enabled)}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Payment API</label>
                  {getStatusBadge(settings.integrationSettings.externalApis.payment.enabled)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Integration Status */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Integration Status</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-sm font-medium text-gray-700">Google Drive</h5>
              {getStatusBadge(settings.integrationSettings.googleDrive.enabled)}
            </div>
            <p className="text-xs text-gray-500">
              {settings.integrationSettings.googleDrive.enabled 
                ? 'Connected for backup and file storage'
                : 'Not connected - enable to backup data to cloud'
              }
            </p>
            {settings.integrationSettings.googleDrive.enabled && (
              <div className="mt-2 text-xs text-gray-500">
                Last sync: {getSyncStatusBadge(settings.integrationSettings.googleDrive.lastSync)}
              </div>
            )}
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-sm font-medium text-gray-700">External APIs</h5>
              <span className="text-xs text-gray-500">
                {[
                  settings.integrationSettings.externalApis.weather.enabled,
                  settings.integrationSettings.externalApis.sms.enabled,
                  settings.integrationSettings.externalApis.payment.enabled
                ].filter(Boolean).length}/3 Connected
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Weather, SMS, and payment gateway integrations
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Quick Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <RefreshCw className="w-4 h-4" />
            Test Google Drive
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Cloud className="w-4 h-4" />
            Sync Now
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Key className="w-4 h-4" />
            Validate APIs
          </button>
        </div>
      </div>

      {/* Help & Documentation */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-2">Integration Help</h4>
            <p className="text-sm text-blue-700 mb-3">
              To set up Google Drive integration, you'll need to create a Google Cloud Project and enable the Google Drive API.
            </p>
            <div className="space-y-2 text-xs text-blue-600">
              <p>• Create a project in Google Cloud Console</p>
              <p>• Enable Google Drive API</p>
              <p>• Create OAuth 2.0 credentials</p>
              <p>• Download the client configuration file</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationSettings;
