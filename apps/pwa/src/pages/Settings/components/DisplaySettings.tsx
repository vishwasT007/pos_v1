import React, { useState } from 'react';
import { Monitor, Save, Edit3, Palette, Globe, Eye } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { DisplaySettings as DisplaySettingsType } from '../types/settings.types';

const DisplaySettings: React.FC = () => {
  const {
    settings,
    saveDisplaySettings
  } = useSettings();

  const [editing, setEditing] = useState(false);
  const [displayForm, setDisplayForm] = useState<DisplaySettingsType>(settings.displaySettings);

  const handleSave = async () => {
    const success = await saveDisplaySettings(displayForm);
    if (success) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setDisplayForm(settings.displaySettings);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Monitor className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Display Settings</h3>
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

      {/* Theme Settings */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Palette className="w-6 h-6 text-purple-600" />
            <h4 className="text-md font-medium text-gray-900">Theme & Appearance</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Theme
                </label>
                <select
                  value={displayForm.theme}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    theme: e.target.value as 'light' | 'dark' | 'auto'
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto (System)</option>
                </select>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showAnimations"
                  checked={displayForm.showAnimations}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    showAnimations: e.target.checked
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="showAnimations" className="ml-2 block text-sm text-gray-900">
                  Show Animations
                </label>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Theme</label>
                <p className="text-sm text-gray-900 capitalize">
                  {settings.displaySettings.theme}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Animations</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.showAnimations ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Language & Localization */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Globe className="w-6 h-6 text-green-600" />
            <h4 className="text-md font-medium text-gray-900">Language & Localization</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <select
                  value={displayForm.language}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    language: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="gu">Gujarati</option>
                  <option value="mr">Marathi</option>
                  <option value="bn">Bengali</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Format
                </label>
                <select
                  value={displayForm.dateFormat}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    dateFormat: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time Format
                </label>
                <select
                  value={displayForm.timeFormat}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    timeFormat: e.target.value as '12h' | '24h'
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="24h">24 Hour</option>
                  <option value="12h">12 Hour</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number Format
                </label>
                <select
                  value={displayForm.numberFormat}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    numberFormat: e.target.value as 'indian' | 'international'
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="indian">Indian (1,00,000)</option>
                  <option value="international">International (100,000)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Decimal Places
                </label>
                <input
                  type="number"
                  value={displayForm.decimalPlaces}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    decimalPlaces: parseInt(e.target.value) || 2
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="4"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Language</label>
                <p className="text-sm text-gray-900">
                  {displayForm.language === 'en' ? 'English' : 
                   displayForm.language === 'hi' ? 'Hindi' :
                   displayForm.language === 'gu' ? 'Gujarati' :
                   displayForm.language === 'mr' ? 'Marathi' :
                   displayForm.language === 'bn' ? 'Bengali' : displayForm.language}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Date Format</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.dateFormat}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Time Format</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.timeFormat === '24h' ? '24 Hour' : '12 Hour'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Number Format</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.numberFormat === 'indian' ? 'Indian (1,00,000)' : 'International (100,000)'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Decimal Places</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.decimalPlaces}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Eye className="w-6 h-6 text-blue-600" />
            <h4 className="text-md font-medium text-gray-900">Display Preferences</h4>
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editing ? (
            <div className="space-y-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showNotifications"
                  checked={displayForm.showNotifications}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    showNotifications: e.target.checked
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="showNotifications" className="ml-2 block text-sm text-gray-900">
                  Show Desktop Notifications
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showAnimations"
                  checked={displayForm.showAnimations}
                  onChange={(e) => setDisplayForm({
                    ...displayForm,
                    showAnimations: e.target.checked
                  })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="showAnimations" className="ml-2 block text-sm text-gray-900">
                  Enable UI Animations
                </label>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Desktop Notifications</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.showNotifications ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">UI Animations</label>
                <p className="text-sm text-gray-900">
                  {settings.displaySettings.showAnimations ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Preview</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h5 className="text-sm font-medium text-gray-700 mb-2">Date & Time</h5>
            <p className="text-sm text-gray-900">
              Date: {new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </p>
            <p className="text-sm text-gray-900">
              Time: {new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: displayForm.timeFormat === '12h'
              })}
            </p>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <h5 className="text-sm font-medium text-gray-700 mb-2">Number Format</h5>
            <p className="text-sm text-gray-900">
              Amount: {displayForm.numberFormat === 'indian' ? '₹1,00,000.00' : '₹100,000.00'}
            </p>
            <p className="text-sm text-gray-900">
              Decimal Places: {displayForm.decimalPlaces}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisplaySettings;
