import React, { useState } from 'react';
import { Bell, Save, Edit3, Mail, MessageSquare, Smartphone, CheckCircle, XCircle } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { NotificationSettings as NotificationSettingsType } from '../types/settings.types';

const NotificationSettings: React.FC = () => {
  const {
    settings,
    saveNotificationSettings
  } = useSettings();

  const [editing, setEditing] = useState(false);
  const [notificationForm, setNotificationForm] = useState<NotificationSettingsType>(settings.notificationSettings);

  const handleSave = async () => {
    const success = await saveNotificationSettings(notificationForm);
    if (success) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setNotificationForm(settings.notificationSettings);
    setEditing(false);
  };

  const getStatusBadge = (enabled: boolean) => {
    return enabled ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="w-3 h-3 mr-1" />
        Enabled
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <XCircle className="w-3 h-3 mr-1" />
        Disabled
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Notification Settings</h3>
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

      {/* Email Notifications */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Mail className="w-6 h-6 text-blue-600" />
            <h4 className="text-md font-medium text-gray-900">Email Notifications</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="emailEnabled"
                  checked={notificationForm.email.enabled}
                  onChange={(e) => setNotificationForm({
                    ...notificationForm,
                    email: {
                      ...notificationForm.email,
                      enabled: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="emailEnabled" className="ml-2 block text-sm text-gray-900">
                  Enable Email Notifications
                </label>
              </div>
              
              {notificationForm.email.enabled && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SMTP Host
                      </label>
                      <input
                        type="text"
                        value={notificationForm.email.smtp.host}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          email: {
                            ...notificationForm.email,
                            smtp: {
                              ...notificationForm.email.smtp,
                              host: e.target.value
                            }
                          }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="smtp.gmail.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SMTP Port
                      </label>
                      <input
                        type="number"
                        value={notificationForm.email.smtp.port}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          email: {
                            ...notificationForm.email,
                            smtp: {
                              ...notificationForm.email.smtp,
                              port: parseInt(e.target.value) || 587
                            }
                          }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="587"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Username
                      </label>
                      <input
                        type="text"
                        value={notificationForm.email.smtp.username}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          email: {
                            ...notificationForm.email,
                            smtp: {
                              ...notificationForm.email.smtp,
                              username: e.target.value
                            }
                          }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="your-email@gmail.com"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password
                      </label>
                      <input
                        type="password"
                        value={notificationForm.email.smtp.password}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          email: {
                            ...notificationForm.email,
                            smtp: {
                              ...notificationForm.email.smtp,
                              password: e.target.value
                            }
                          }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter password"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="emailSecure"
                      checked={notificationForm.email.smtp.secure}
                      onChange={(e) => setNotificationForm({
                        ...notificationForm,
                        email: {
                          ...notificationForm.email,
                          smtp: {
                            ...notificationForm.email.smtp,
                            secure: e.target.checked
                          }
                        }
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="emailSecure" className="ml-2 block text-sm text-gray-900">
                      Use SSL/TLS
                    </label>
                  </div>
                  
                  <div className="border-t pt-6">
                    <h5 className="text-sm font-medium text-gray-700 mb-4">Notification Types</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="emailLowStock"
                          checked={notificationForm.email.notifications.lowStock}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            email: {
                              ...notificationForm.email,
                              notifications: {
                                ...notificationForm.email.notifications,
                                lowStock: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="emailLowStock" className="ml-2 block text-sm text-gray-900">
                          Low Stock Alerts
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="emailDuePayments"
                          checked={notificationForm.email.notifications.duePayments}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            email: {
                              ...notificationForm.email,
                              notifications: {
                                ...notificationForm.email.notifications,
                                duePayments: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="emailDuePayments" className="ml-2 block text-sm text-gray-900">
                          Due Payment Reminders
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="emailNewOrders"
                          checked={notificationForm.email.notifications.newOrders}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            email: {
                              ...notificationForm.email,
                              notifications: {
                                ...notificationForm.email.notifications,
                                newOrders: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="emailNewOrders" className="ml-2 block text-sm text-gray-900">
                          New Order Notifications
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="emailSystemAlerts"
                          checked={notificationForm.email.notifications.systemAlerts}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            email: {
                              ...notificationForm.email,
                              notifications: {
                                ...notificationForm.email.notifications,
                                systemAlerts: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="emailSystemAlerts" className="ml-2 block text-sm text-gray-900">
                          System Alerts
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                {getStatusBadge(settings.notificationSettings.email.enabled)}
              </div>
              
              {settings.notificationSettings.email.enabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">SMTP Host</label>
                    <p className="text-sm text-gray-900">
                      {settings.notificationSettings.email.smtp.host}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">SMTP Port</label>
                    <p className="text-sm text-gray-900">
                      {settings.notificationSettings.email.smtp.port}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
                    <p className="text-sm text-gray-900">
                      {settings.notificationSettings.email.smtp.username}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">SSL/TLS</label>
                    <p className="text-sm text-gray-900">
                      {settings.notificationSettings.email.smtp.secure ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SMS Notifications */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-green-600" />
            <h4 className="text-md font-medium text-gray-900">SMS Notifications</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="smsEnabled"
                  checked={notificationForm.sms.enabled}
                  onChange={(e) => setNotificationForm({
                    ...notificationForm,
                    sms: {
                      ...notificationForm.sms,
                      enabled: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="smsEnabled" className="ml-2 block text-sm text-gray-900">
                  Enable SMS Notifications
                </label>
              </div>
              
              {notificationForm.sms.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SMS Provider
                    </label>
                    <select
                      value={notificationForm.sms.provider}
                      onChange={(e) => setNotificationForm({
                        ...notificationForm,
                        sms: {
                          ...notificationForm.sms,
                          provider: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="twilio">Twilio</option>
                      <option value="msg91">MSG91</option>
                      <option value="textlocal">TextLocal</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={notificationForm.sms.apiKey}
                      onChange={(e) => setNotificationForm({
                        ...notificationForm,
                        sms: {
                          ...notificationForm.sms,
                          apiKey: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter API key"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <h5 className="text-sm font-medium text-gray-700 mb-4">Notification Types</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="smsLowStock"
                          checked={notificationForm.sms.notifications.lowStock}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            sms: {
                              ...notificationForm.sms,
                              notifications: {
                                ...notificationForm.sms.notifications,
                                lowStock: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="smsLowStock" className="ml-2 block text-sm text-gray-900">
                          Low Stock Alerts
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="smsDuePayments"
                          checked={notificationForm.sms.notifications.duePayments}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            sms: {
                              ...notificationForm.sms,
                              notifications: {
                                ...notificationForm.sms.notifications,
                                duePayments: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="smsDuePayments" className="ml-2 block text-sm text-gray-900">
                          Due Payment Reminders
                        </label>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="smsNewOrders"
                          checked={notificationForm.sms.notifications.newOrders}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            sms: {
                              ...notificationForm.sms,
                              notifications: {
                                ...notificationForm.sms.notifications,
                                newOrders: e.target.checked
                              }
                            }
                          })}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="smsNewOrders" className="ml-2 block text-sm text-gray-900">
                          New Order Notifications
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                {getStatusBadge(settings.notificationSettings.sms.enabled)}
              </div>
              
              {settings.notificationSettings.sms.enabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Provider</label>
                    <p className="text-sm text-gray-900 capitalize">
                      {settings.notificationSettings.sms.provider}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Push Notifications */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Smartphone className="w-6 h-6 text-purple-600" />
            <h4 className="text-md font-medium text-gray-900">Push Notifications</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="pushEnabled"
                  checked={notificationForm.push.enabled}
                  onChange={(e) => setNotificationForm({
                    ...notificationForm,
                    push: {
                      ...notificationForm.push,
                      enabled: e.target.checked
                    }
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="pushEnabled" className="ml-2 block text-sm text-gray-900">
                  Enable Push Notifications
                </label>
              </div>
              
              {notificationForm.push.enabled && (
                <div className="border-t pt-6">
                  <h5 className="text-sm font-medium text-gray-700 mb-4">Notification Types</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pushLowStock"
                        checked={notificationForm.push.notifications.lowStock}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          push: {
                            ...notificationForm.push,
                            notifications: {
                              ...notificationForm.push.notifications,
                              lowStock: e.target.checked
                            }
                          }
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="pushLowStock" className="ml-2 block text-sm text-gray-900">
                        Low Stock Alerts
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pushDuePayments"
                        checked={notificationForm.push.notifications.duePayments}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          push: {
                            ...notificationForm.push,
                            notifications: {
                              ...notificationForm.push.notifications,
                              duePayments: e.target.checked
                            }
                          }
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="pushDuePayments" className="ml-2 block text-sm text-gray-900">
                        Due Payment Reminders
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pushNewOrders"
                        checked={notificationForm.push.notifications.newOrders}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          push: {
                            ...notificationForm.push,
                            notifications: {
                              ...notificationForm.push.notifications,
                              newOrders: e.target.checked
                            }
                          }
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="pushNewOrders" className="ml-2 block text-sm text-gray-900">
                        New Order Notifications
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pushSystemAlerts"
                        checked={notificationForm.push.notifications.systemAlerts}
                        onChange={(e) => setNotificationForm({
                          ...notificationForm,
                          push: {
                            ...notificationForm.push,
                            notifications: {
                              ...notificationForm.push.notifications,
                              systemAlerts: e.target.checked
                            }
                          }
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="pushSystemAlerts" className="ml-2 block text-sm text-gray-900">
                        System Alerts
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                {getStatusBadge(settings.notificationSettings.push.enabled)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Test Notifications */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Test Notifications</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Mail className="w-4 h-4" />
            Test Email
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <MessageSquare className="w-4 h-4" />
            Test SMS
          </button>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <Smartphone className="w-4 h-4" />
            Test Push
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
