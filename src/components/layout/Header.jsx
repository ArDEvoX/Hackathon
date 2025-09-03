import React from 'react';
import { Settings, User, LogOut, Download, Upload, RefreshCw, Bot } from 'lucide-react';
import { useAI } from '../../contexts/AIContext';

const Header = ({ currentClient, onConfigToggle, isConfigMode, onAISettingsOpen }) => {
  const { isInitialized } = useAI();
  const handleExportConfig = () => {
    if (currentClient) {
      const exportData = {
        client: currentClient,
        exportedAt: new Date().toISOString(),
        version: '1.0',
        type: 'dailyKaizenClientConfig'
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentClient.name.replace(/\s+/g, '_')}_config.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleImportConfig = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const importData = JSON.parse(event.target.result);
            if (importData.type === 'dailyKaizenClientConfig' && importData.client) {
              // Handle import logic here
              console.log('Configuration imported:', importData.client);
            } else {
              alert('Invalid file format');
            }
          } catch (error) {
            alert('Import error: ' + error.message);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                style={{ 
                  backgroundColor: currentClient?.branding?.primaryColor || '#1f2937' 
                }}
              >
                DK
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {currentClient?.branding?.companyName || 'Daily Kaizen'}
                </h1>
                <p className="text-sm text-gray-500">
                  Modular application for consultants
                </p>
              </div>
            </div>
          </div>

          {/* Current Client Info */}
          <div className="flex items-center space-x-4">
            {currentClient && (
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {currentClient.name}
                </p>
                <p className="text-xs text-gray-500">
                  {currentClient.modules?.filter(m => 
                    m.subModules?.some(sub => sub.enabled)
                  ).length || 0} active modules
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              {/* Export/Import Buttons */}
              <button
                onClick={handleExportConfig}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Export configuration"
              >
                <Download size={18} />
              </button>
              
              <button
                onClick={handleImportConfig}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Import configuration"
              >
                <Upload size={18} />
              </button>

              {/* AI Settings Button */}
              <button
                onClick={onAISettingsOpen}
                className={`p-2 rounded-lg transition-colors relative ${
                  isInitialized
                    ? 'text-blue-600 bg-blue-50 hover:bg-blue-100'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title="AI Configuration"
              >
                <Bot size={18} />
                {isInitialized && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
                )}
              </button>

              {/* Refresh Button */}
              <button
                onClick={() => window.location.reload()}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Refresh application"
              >
                <RefreshCw size={18} />
              </button>

              {/* Configuration Toggle */}
              <button
                onClick={onConfigToggle}
                className={`p-2 rounded-lg transition-colors ${
                  isConfigMode
                    ? 'text-blue-600 bg-blue-100 hover:bg-blue-200'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
                title={isConfigMode ? 'Exit configuration' : 'Configure modules'}
              >
                <Settings size={18} />
              </button>

              {/* User Menu */}
              <div className="relative">
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  <User size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Mode Banner */}
        {isConfigMode && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Settings className="text-blue-600" size={16} />
                <span className="text-sm font-medium text-blue-800">
                  Configuration Mode
                </span>
                <span className="text-sm text-blue-600">
                  Customize modules for this client
                </span>
              </div>
              <button
                onClick={onConfigToggle}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Finish configuration
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
