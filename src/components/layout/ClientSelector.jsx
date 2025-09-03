import React, { useState } from 'react';
import { ChevronDown, Plus, Building2, Settings, Download, Upload } from 'lucide-react';
import { useConfig } from '../../contexts/ConfigContext';
import { loadTemplates, createClientFromTemplate } from '../../services/configService';

const ClientSelector = ({ currentClient, onClientChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const { clients, addClient } = useConfig();

  const templates = loadTemplates();

  const handleCreateClient = () => {
    if (newClientName.trim() && selectedTemplate) {
      try {
        const newClient = createClientFromTemplate(selectedTemplate, newClientName.trim());
        addClient(newClient);
        onClientChange(newClient);
        setShowNewClientModal(false);
        setNewClientName('');
        setSelectedTemplate('');
      } catch (error) {
        alert('Error creating client: ' + error.message);
      }
    }
  };

  return (
    <>
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Client Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Building2 size={16} className="text-gray-500" />
                <span className="font-medium text-gray-900">
                  {currentClient?.name || 'Select a client'}
                </span>
                <ChevronDown 
                  size={16} 
                  className={`text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
                />
              </button>

              {/* Dropdown Menu */}
              {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  <div className="p-2">
                    {/* Current Clients */}
                    <div className="mb-2">
                      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider px-2 py-1">
                        Existing Clients
                      </h3>
                      {clients && clients.length > 0 ? (
                        clients.map((client) => (
                          <button
                            key={client.id}
                            onClick={() => {
                              onClientChange(client);
                              setIsOpen(false);
                            }}
                            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors ${
                              currentClient?.id === client.id ? 'bg-blue-50 border border-blue-200' : ''
                            }`}
                          >
                            <div 
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                              style={{ backgroundColor: client.branding?.primaryColor || '#1f2937' }}
                            >
                              {client.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 text-left">
                              <p className="font-medium text-gray-900">{client.name}</p>
                              <p className="text-xs text-gray-500">
                                {client.modules?.filter(m => m.subModules?.some(sub => sub.enabled)).length || 0} active modules
                              </p>
                            </div>
                            {currentClient?.id === client.id && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </button>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 px-3 py-2">No clients configured</p>
                      )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-200 my-2"></div>

                    {/* Actions */}
                    <button
                      onClick={() => {
                        setShowNewClientModal(true);
                        setIsOpen(false);
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Plus size={16} />
                      <span className="font-medium">New Client</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Client Info */}
            {currentClient && (
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>
                  Template: {templates.find(t => t.id === currentClient.templateId)?.name || 'Custom'}
                </span>
                <span>•</span>
                <span>
                  Created on {new Date(currentClient.createdAt).toLocaleDateString('en-US')}
                </span>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowNewClientModal(true)}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Plus size={14} />
              <span>New</span>
            </button>
          </div>
        </div>
      </div>

      {/* New Client Modal */}
      {showNewClientModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Create New Client
            </h2>

            <div className="space-y-4">
              {/* Client Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Name
                </label>
                <input
                  type="text"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  placeholder="e.g. Acme Manufacturing Plant"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Template
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a template</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                {selectedTemplate && (
                  <p className="text-xs text-gray-500 mt-1">
                    {templates.find(t => t.id === selectedTemplate)?.description}
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowNewClientModal(false);
                  setNewClientName('');
                  setSelectedTemplate('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateClient}
                disabled={!newClientName.trim() || !selectedTemplate}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Create Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default ClientSelector;
