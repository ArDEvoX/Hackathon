import React, { useState } from 'react';
import { Settings, Key, Check, X, Bot } from 'lucide-react';
import { useAI } from '../../contexts/AIContext';

const AISettings = ({ isOpen, onClose }) => {
  const { isInitialized, initializeAI, apiKey } = useAI();
  const [inputApiKey, setInputApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSaveApiKey = async () => {
    if (!inputApiKey.trim()) {
      setMessage('Please enter a valid API key');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const success = await initializeAI(inputApiKey.trim());
      if (success) {
        setMessage('AI configured successfully!');
        setTimeout(() => {
          onClose();
          setMessage('');
        }, 2000);
      } else {
        setMessage('Error: Invalid API key');
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem('openai_api_key');
    setInputApiKey('');
    setMessage('API key removed. Reload the page to apply changes.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Bot className="text-blue-600" size={24} />
            <h2 className="text-xl font-semibold text-gray-900">AI Configuration</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center space-x-3 p-4 rounded-lg bg-gray-50">
            <div className={`w-3 h-3 rounded-full ${isInitialized ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <div>
              <p className="font-medium text-gray-900">
                {isInitialized ? 'AI Enabled' : 'AI Disabled'}
              </p>
              <p className="text-sm text-gray-600">
                {isInitialized 
                  ? 'AI assistant is ready to help you'
                  : 'Configure your OpenAI API key to enable AI'
                }
              </p>
            </div>
          </div>

          {/* API Key Input */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              OpenAI API Key
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="password"
                value={inputApiKey}
                onChange={(e) => setInputApiKey(e.target.value)}
                placeholder={isInitialized ? "••••••••••••••••" : "sk-..."}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <p className="text-xs text-gray-500">
              Your API key is stored locally and never shared.
            </p>
          </div>

          {/* Message */}
          {message && (
            <div className={`p-3 rounded-lg ${
              message.includes('successfully') 
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <div className="flex items-center space-x-2">
                {message.includes('successfully') ? (
                  <Check size={16} />
                ) : (
                  <X size={16} />
                )}
                <span className="text-sm">{message}</span>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-2">How to get an API key?</h3>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Visit <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">platform.openai.com</a></li>
              <li>Sign in or create an account</li>
              <li>Click "Create new secret key"</li>
              <li>Copy the key and paste it above</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              onClick={handleSaveApiKey}
              disabled={isLoading || !inputApiKey.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Configuring...</span>
                </>
              ) : (
                <>
                  <Settings size={16} />
                  <span>Configure AI</span>
                </>
              )}
            </button>

            {isInitialized && (
              <button
                onClick={handleRemoveApiKey}
                className="px-4 py-2 border border-red-300 text-red-700 hover:bg-red-50 rounded-lg font-medium transition-colors"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISettings;
