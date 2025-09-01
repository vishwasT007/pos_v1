import React, { useState, useEffect } from 'react'
import { Settings as SettingsIcon, Save, Building2, FileText, Shield } from 'lucide-react'

interface GSTSettings {
  businessName: string
  gstin: string
  address: string
  stateCode: string
  contact: string
  pesticideLicenseNo: string
  pesticideLicenseValidity: string
  fertilizerLicenseNo: string
  fertilizerLicenseValidity: string
  invoicePrefix: string
  enableGST: boolean
}

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'gst' | 'licenses' | 'invoices'>('general')
  const [gstSettings, setGstSettings] = useState<GSTSettings>({
    businessName: '',
    gstin: '',
    address: '',
    stateCode: '',
    contact: '',
    pesticideLicenseNo: '',
    pesticideLicenseValidity: '',
    fertilizerLicenseNo: '',
    fertilizerLicenseValidity: '',
    invoicePrefix: 'INV/2025/',
    enableGST: true
  })

  useEffect(() => {
    // Load saved settings from localStorage
    const saved = localStorage.getItem('krushi-kendra-settings')
    if (saved) {
      setGstSettings(JSON.parse(saved))
    }
  }, [])

  const handleSave = () => {
    localStorage.setItem('krushi-kendra-settings', JSON.stringify(gstSettings))
    // Show success message
    alert('Settings saved successfully!')
  }

  const indianStates = [
    { code: '01', name: 'Jammu & Kashmir' },
    { code: '02', name: 'Himachal Pradesh' },
    { code: '03', name: 'Punjab' },
    { code: '04', name: 'Chandigarh' },
    { code: '05', name: 'Uttarakhand' },
    { code: '06', name: 'Haryana' },
    { code: '07', name: 'Delhi' },
    { code: '08', name: 'Rajasthan' },
    { code: '09', name: 'Uttar Pradesh' },
    { code: '10', name: 'Bihar' },
    { code: '11', name: 'Sikkim' },
    { code: '12', name: 'Arunachal Pradesh' },
    { code: '13', name: 'Nagaland' },
    { code: '14', name: 'Manipur' },
    { code: '15', name: 'Mizoram' },
    { code: '16', name: 'Tripura' },
    { code: '17', name: 'Meghalaya' },
    { code: '18', name: 'Assam' },
    { code: '19', name: 'West Bengal' },
    { code: '20', name: 'Jharkhand' },
    { code: '21', name: 'Odisha' },
    { code: '22', name: 'Chhattisgarh' },
    { code: '23', name: 'Madhya Pradesh' },
    { code: '24', name: 'Gujarat' },
    { code: '25', name: 'Daman & Diu' },
    { code: '26', name: 'Dadra & Nagar Haveli' },
    { code: '27', name: 'Maharashtra' },
    { code: '28', name: 'Andhra Pradesh' },
    { code: '29', name: 'Karnataka' },
    { code: '30', name: 'Goa' },
    { code: '31', name: 'Lakshadweep' },
    { code: '32', name: 'Kerala' },
    { code: '33', name: 'Tamil Nadu' },
    { code: '34', name: 'Puducherry' },
    { code: '35', name: 'Andaman & Nicobar Islands' },
    { code: '36', name: 'Telangana' },
    { code: '37', name: 'Andhra Pradesh (New)' }
  ]

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <SettingsIcon className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Configure your Krushi Kendra application</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'general'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          General
        </button>
        <button
          onClick={() => setActiveTab('gst')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'gst'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          GST & Business
        </button>
        <button
          onClick={() => setActiveTab('licenses')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'licenses'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Licenses
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'invoices'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Invoices
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <SettingsIcon className="w-6 h-6 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
            </div>
            <p className="text-gray-600">Basic application configuration and preferences.</p>
            {/* Add general settings here */}
          </div>
        )}

        {activeTab === 'gst' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">GST & Business Details</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  value={gstSettings.businessName}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, businessName: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter business name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GSTIN
                </label>
                <input
                  type="text"
                  value={gstSettings.gstin}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, gstin: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="22AAAAA0000A1Z5"
                  maxLength={15}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Address *
                </label>
                <textarea
                  value={gstSettings.address}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, address: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter complete business address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State *
                </label>
                <select
                  value={gstSettings.stateCode}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, stateCode: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select State</option>
                  {indianStates.map(state => (
                    <option key={state.code} value={state.code}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={gstSettings.contact}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, contact: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter contact number"
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={gstSettings.enableGST}
                    onChange={(e) => setGstSettings(prev => ({ ...prev, enableGST: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Enable GST for invoices</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'licenses' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">License Details</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pesticide License Number
                </label>
                <input
                  type="text"
                  value={gstSettings.pesticideLicenseNo}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, pesticideLicenseNo: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter pesticide license number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pesticide License Validity
                </label>
                <input
                  type="date"
                  value={gstSettings.pesticideLicenseValidity}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, pesticideLicenseValidity: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fertilizer License Number
                </label>
                <input
                  type="text"
                  value={gstSettings.fertilizerLicenseNo}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, fertilizerLicenseNo: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter fertilizer license number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fertilizer License Validity
                </label>
                <input
                  type="date"
                  value={gstSettings.fertilizerLicenseValidity}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, fertilizerLicenseValidity: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-900">Invoice Configuration</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Invoice Number Prefix
                </label>
                <input
                  type="text"
                  value={gstSettings.invoicePrefix}
                  onChange={(e) => setGstSettings(prev => ({ ...prev, invoicePrefix: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="INV/2025/"
                />
                <p className="text-xs text-gray-500 mt-1">Format: INV/2025/001, INV/2025/002...</p>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t border-gray-200">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings
