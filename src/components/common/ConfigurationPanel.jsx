import React, { useState } from 'react';
import { Settings, Save, Eye, EyeOff, Palette, Download, Upload } from 'lucide-react';
import { useConfig } from '../../contexts/ConfigContext';

const ConfigurationPanel = ({ currentClient, onClientUpdate, availableModules }) => {
  const [activeTab, setActiveTab] = useState('modules');
  const [brandingChanges, setBrandingChanges] = useState({});
  const { updateClientModules, updateClientBranding, exportClientConfiguration } = useConfig();

  const handleSubModuleToggle = (moduleId, subModuleId) => {
    if (!currentClient) return;

    const updatedModules = currentClient.modules.map(module => {
      if (module.id === moduleId) {
        return {
          ...module,
          subModules: module.subModules.map(subModule => 
            subModule.id === subModuleId 
              ? { ...subModule, enabled: !subModule.enabled }
              : subModule
          )
        };
      }
      return module;
    });

    updateClientModules(updatedModules);
  };

  const handleBrandingChange = (field, value) => {
    setBrandingChanges(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveBrandingChanges = () => {
    if (Object.keys(brandingChanges).length > 0) {
      updateClientBranding(brandingChanges);
      setBrandingChanges({});
    }
  };

  const getEnabledCount = (module) => {
    return module.subModules?.filter(sub => sub.enabled).length || 0;
  };

  const getTotalCount = (module) => {
    return module.subModules?.length || 0;
  };

  if (!currentClient) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Settings className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500">No client selected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Configuration - {currentClient.name}
        </h1>
        <p className="text-gray-600">
          Customize modules and appearance for this client
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('modules')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'modules'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Modules & Features
          </button>
          <button
            onClick={() => setActiveTab('branding')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'branding'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Appearance & Branding
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'export'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Import / Export
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'modules' && (
        <div className="space-y-6">
          {/* Modules Configuration */}
          {currentClient.modules?.map((module) => (
            <div key={module.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div 
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${module.color || 'bg-gray-500'}`}
                  >
                    <Settings size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {module.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {module.description}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {getEnabledCount(module)} / {getTotalCount(module)}
                  </div>
                  <div className="text-xs text-gray-500">
                    active features
                  </div>
                </div>
              </div>

              {/* Sub-modules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {module.subModules?.map((subModule) => (
                  <div
                    key={subModule.id}
                    className={`p-4 border rounded-lg transition-colors ${
                      subModule.enabled
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {subModule.enabled ? (
                          <Eye className="text-green-600" size={16} />
                        ) : (
                          <EyeOff className="text-gray-400" size={16} />
                        )}
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {subModule.name}
                          </h4>
                          {subModule.description && (
                            <p className="text-xs text-gray-600 mt-1">
                              {subModule.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleSubModuleToggle(module.id, subModule.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          subModule.enabled ? 'bg-green-600' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            subModule.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'branding' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Palette className="mr-2" size={20} />
              Appearance Customization
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={brandingChanges.companyName ?? currentClient.branding?.companyName ?? ''}
                  onChange={(e) => handleBrandingChange('companyName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Name displayed in the application"
                />
              </div>

              {/* Primary Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Color
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={brandingChanges.primaryColor ?? currentClient.branding?.primaryColor ?? '#1f2937'}
                    onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
                    className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brandingChanges.primaryColor ?? currentClient.branding?.primaryColor ?? '#1f2937'}
                    onChange={(e) => handleBrandingChange('primaryColor', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="#1f2937"
                  />
                </div>
              </div>

              {/* Secondary Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Secondary Color
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={brandingChanges.secondaryColor ?? currentClient.branding?.secondaryColor ?? '#f59e0b'}
                    onChange={(e) => handleBrandingChange('secondaryColor', e.target.value)}
                    className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={brandingChanges.secondaryColor ?? currentClient.branding?.secondaryColor ?? '#f59e0b'}
                    onChange={(e) => handleBrandingChange('secondaryColor', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="#f59e0b"
                  />
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Preview</h4>
              <div className="flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                  style={{ 
                    backgroundColor: brandingChanges.primaryColor ?? currentClient.branding?.primaryColor ?? '#1f2937'
                  }}
                >
                  DK
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900">
                    {brandingChanges.companyName ?? currentClient.branding?.companyName ?? 'Daily Kaizen'}
                  </h5>
                  <p className="text-sm text-gray-500">Modular application for consultants</p>
                </div>
              </div>
            </div>

            {/* Save Button */}
            {Object.keys(brandingChanges).length > 0 && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={saveBrandingChanges}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save size={16} />
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Configuration Management
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Export */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <Download className="text-blue-600" size={20} />
                  <h4 className="font-medium text-gray-900">Export Configuration</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Download the current client configuration to save or share it.
                </p>
                <button
                  onClick={() => exportClientConfiguration(currentClient.id)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Download Configuration
                </button>
              </div>

              {/* Import */}
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <Upload className="text-green-600" size={20} />
                  <h4 className="font-medium text-gray-900">Import Configuration</h4>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Import an existing configuration to create a new client or replace the current configuration.
                </p>
                <input
                  type="file"
                  accept=".json"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
            </div>
          </div>

          {/* Client Information */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Client Information
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Client ID:</span>
                <p className="font-mono text-xs">{currentClient.id}</p>
              </div>
              <div>
                <span className="text-gray-500">Template:</span>
                <p>{currentClient.templateId || 'Custom'}</p>
              </div>
              <div>
                <span className="text-gray-500">Created on:</span>
                <p>{new Date(currentClient.createdAt).toLocaleDateString('en-US')}</p>
              </div>
              <div>
                <span className="text-gray-500">Modified on:</span>
                <p>{new Date(currentClient.updatedAt).toLocaleDateString('en-US')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfigurationPanel;
