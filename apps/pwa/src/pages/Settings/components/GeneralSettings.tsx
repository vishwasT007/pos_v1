import React, { useState } from 'react';
import { Building, Save, Edit3, Globe, DollarSign, FileText } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { CompanyInfo, BusinessSettings } from '../types/settings.types';

const GeneralSettings: React.FC = () => {
  const {
    settings,
    saveCompanyInfo,
    saveBusinessSettings
  } = useSettings();

  const [editingCompany, setEditingCompany] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState(false);
  const [companyForm, setCompanyForm] = useState<CompanyInfo>(settings.companyInfo);
  const [businessForm, setBusinessForm] = useState<BusinessSettings>(settings.businessSettings);

  const handleCompanySave = async () => {
    const success = await saveCompanyInfo(companyForm);
    if (success) {
      setEditingCompany(false);
    }
  };

  const handleBusinessSave = async () => {
    const success = await saveBusinessSettings(businessForm);
    if (success) {
      setEditingBusiness(false);
    }
  };

  const handleCompanyCancel = () => {
    setCompanyForm(settings.companyInfo);
    setEditingCompany(false);
  };

  const handleBusinessCancel = () => {
    setBusinessForm(settings.businessSettings);
    setEditingBusiness(false);
  };

  return (
    <div className="space-y-8">
      {/* Company Information */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-medium text-gray-900">Company Information</h3>
            </div>
            {!editingCompany ? (
              <button
                onClick={() => setEditingCompany(true)}
                className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCompanySave}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={handleCompanyCancel}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editingCompany ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter company name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter email address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter phone number"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={companyForm.website || ''}
                  onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter website URL"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <input
                  type="text"
                  value={companyForm.address}
                  onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter street address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={companyForm.city}
                  onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter city"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State *
                </label>
                <input
                  type="text"
                  value={companyForm.state}
                  onChange={(e) => setCompanyForm({ ...companyForm, state: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter state"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pincode *
                </label>
                <input
                  type="text"
                  value={companyForm.pincode}
                  onChange={(e) => setCompanyForm({ ...companyForm, pincode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter pincode"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GSTIN *
                </label>
                <input
                  type="text"
                  value={companyForm.gstin}
                  onChange={(e) => setCompanyForm({ ...companyForm, gstin: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter GSTIN"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PAN *
                </label>
                <input
                  type="text"
                  value={companyForm.pan}
                  onChange={(e) => setCompanyForm({ ...companyForm, pan: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter PAN"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Company Name</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.name}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.email}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.phone}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Website</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.website || 'Not specified'}</p>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                <p className="text-sm text-gray-900">
                  {settings.companyInfo.address}, {settings.companyInfo.city}, {settings.companyInfo.state} - {settings.companyInfo.pincode}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">GSTIN</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.gstin}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">PAN</label>
                <p className="text-sm text-gray-900">{settings.companyInfo.pan}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Business Settings */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-medium text-gray-900">Business Settings</h3>
            </div>
            {!editingBusiness ? (
              <button
                onClick={() => setEditingBusiness(true)}
                className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleBusinessSave}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={handleBusinessCancel}
                  className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="px-6 py-6">
          {editingBusiness ? (
            <div className="space-y-6">
              {/* Basic Settings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency *
                  </label>
                  <select
                    value={businessForm.currency}
                    onChange={(e) => setBusinessForm({ ...businessForm, currency: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timezone *
                  </label>
                  <select
                    value={businessForm.timezone}
                    onChange={(e) => setBusinessForm({ ...businessForm, timezone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Format *
                  </label>
                  <select
                    value={businessForm.dateFormat}
                    onChange={(e) => setBusinessForm({ ...businessForm, dateFormat: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              {/* Tax Settings */}
              <div className="border-t pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Tax Settings
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="gstEnabled"
                      checked={businessForm.taxSettings.gstEnabled}
                      onChange={(e) => setBusinessForm({
                        ...businessForm,
                        taxSettings: {
                          ...businessForm.taxSettings,
                          gstEnabled: e.target.checked
                        }
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="gstEnabled" className="ml-2 block text-sm text-gray-900">
                      Enable GST
                    </label>
                  </div>
                  
                  {businessForm.taxSettings.gstEnabled && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          GST Rate (%)
                        </label>
                        <input
                          type="number"
                          value={businessForm.taxSettings.gstRate}
                          onChange={(e) => setBusinessForm({
                            ...businessForm,
                            taxSettings: {
                              ...businessForm.taxSettings,
                              gstRate: parseFloat(e.target.value) || 0
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CGST Rate (%)
                        </label>
                        <input
                          type="number"
                          value={businessForm.taxSettings.cgstRate}
                          onChange={(e) => setBusinessForm({
                            ...businessForm,
                            taxSettings: {
                              ...businessForm.taxSettings,
                              cgstRate: parseFloat(e.target.value) || 0
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          SGST Rate (%)
                        </label>
                        <input
                          type="number"
                          value={businessForm.taxSettings.sgstRate}
                          onChange={(e) => setBusinessForm({
                            ...businessForm,
                            taxSettings: {
                              ...businessForm.taxSettings,
                              sgstRate: parseFloat(e.target.value) || 0
                            }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Invoice Settings */}
              <div className="border-t pt-6">
                <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Invoice Settings
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Invoice Prefix
                    </label>
                    <input
                      type="text"
                      value={businessForm.invoiceSettings.prefix}
                      onChange={(e) => setBusinessForm({
                        ...businessForm,
                        invoiceSettings: {
                          ...businessForm.invoiceSettings,
                          prefix: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="INV"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Next Invoice Number
                    </label>
                    <input
                      type="number"
                      value={businessForm.invoiceSettings.nextNumber}
                      onChange={(e) => setBusinessForm({
                        ...businessForm,
                        invoiceSettings: {
                          ...businessForm.invoiceSettings,
                          nextNumber: parseInt(e.target.value) || 1
                        }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min="1"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Invoice Terms
                    </label>
                    <textarea
                      value={businessForm.invoiceSettings.terms}
                      onChange={(e) => setBusinessForm({
                        ...businessForm,
                        invoiceSettings: {
                          ...businessForm.invoiceSettings,
                          terms: e.target.value
                        }
                      })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Payment due within 30 days"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Invoice Footer
                    </label>
                    <textarea
                      value={businessForm.invoiceSettings.footer}
                      onChange={(e) => setBusinessForm({
                        ...businessForm,
                        invoiceSettings: {
                          ...businessForm.invoiceSettings,
                          footer: e.target.value
                        }
                      })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Thank you for your business!"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Currency</label>
                <p className="text-sm text-gray-900">{settings.businessSettings.currency}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Timezone</label>
                <p className="text-sm text-gray-900">{settings.businessSettings.timezone}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Date Format</label>
                <p className="text-sm text-gray-900">{settings.businessSettings.dateFormat}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">GST Enabled</label>
                <p className="text-sm text-gray-900">
                  {settings.businessSettings.taxSettings.gstEnabled ? 'Yes' : 'No'}
                </p>
              </div>
              
              {settings.businessSettings.taxSettings.gstEnabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">GST Rate</label>
                    <p className="text-sm text-gray-900">{settings.businessSettings.taxSettings.gstRate}%</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">CGST Rate</label>
                    <p className="text-sm text-gray-900">{settings.businessSettings.taxSettings.cgstRate}%</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">SGST Rate</label>
                    <p className="text-sm text-gray-900">{settings.businessSettings.taxSettings.sgstRate}%</p>
                  </div>
                </>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Invoice Prefix</label>
                <p className="text-sm text-gray-900">{settings.businessSettings.invoiceSettings.prefix}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Next Invoice Number</label>
                <p className="text-sm text-gray-900">{settings.businessSettings.invoiceSettings.nextNumber}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;
