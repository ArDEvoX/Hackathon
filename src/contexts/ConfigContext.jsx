import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { loadClientConfiguration, saveClientConfiguration } from '../services/configService';

const ConfigContext = createContext();

// Configuration reducer
const configReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CLIENT':
      return {
        ...state,
        currentClient: action.payload,
        clients: state.clients.map(client => 
          client.id === action.payload.id ? action.payload : client
        )
      };
    
    case 'ADD_CLIENT':
      return {
        ...state,
        clients: [...state.clients, action.payload]
      };
    
    case 'UPDATE_CLIENT':
      const updatedClients = state.clients.map(client =>
        client.id === action.payload.id ? action.payload : client
      );
      return {
        ...state,
        clients: updatedClients,
        currentClient: state.currentClient?.id === action.payload.id ? action.payload : state.currentClient
      };
    
    case 'DELETE_CLIENT':
      return {
        ...state,
        clients: state.clients.filter(client => client.id !== action.payload),
        currentClient: state.currentClient?.id === action.payload ? null : state.currentClient
      };
    
    case 'SET_CLIENTS':
      return {
        ...state,
        clients: action.payload
      };
    
    case 'UPDATE_CLIENT_MODULES':
      const clientWithUpdatedModules = {
        ...state.currentClient,
        modules: action.payload
      };
      return {
        ...state,
        currentClient: clientWithUpdatedModules,
        clients: state.clients.map(client =>
          client.id === clientWithUpdatedModules.id ? clientWithUpdatedModules : client
        )
      };
    
    case 'UPDATE_CLIENT_BRANDING':
      const clientWithUpdatedBranding = {
        ...state.currentClient,
        branding: { ...state.currentClient.branding, ...action.payload }
      };
      return {
        ...state,
        currentClient: clientWithUpdatedBranding,
        clients: state.clients.map(client =>
          client.id === clientWithUpdatedBranding.id ? clientWithUpdatedBranding : client
        )
      };
    
    default:
      return state;
  }
};

export const ConfigProvider = ({ children, initialClient }) => {
  const [state, dispatch] = useReducer(configReducer, {
    currentClient: initialClient,
    clients: initialClient ? [initialClient] : [],
    isLoading: false,
    error: null
  });

  // Save configuration whenever state changes
  useEffect(() => {
    if (state.currentClient && state.clients.length > 0) {
      saveClientConfiguration({
        lastClient: state.currentClient,
        clients: state.clients
      });
    }
  }, [state.currentClient, state.clients]);

  // Context actions
  const actions = {
    setCurrentClient: (client) => {
      dispatch({ type: 'SET_CLIENT', payload: client });
    },
    
    addClient: (client) => {
      dispatch({ type: 'ADD_CLIENT', payload: client });
    },
    
    updateClient: (client) => {
      dispatch({ type: 'UPDATE_CLIENT', payload: client });
    },
    
    deleteClient: (clientId) => {
      dispatch({ type: 'DELETE_CLIENT', payload: clientId });
    },
    
    updateClientModules: (modules) => {
      dispatch({ type: 'UPDATE_CLIENT_MODULES', payload: modules });
    },
    
    updateClientBranding: (branding) => {
      dispatch({ type: 'UPDATE_CLIENT_BRANDING', payload: branding });
    },
    
    toggleSubModule: (moduleId, subModuleId) => {
      if (!state.currentClient) return;
      
      const updatedModules = state.currentClient.modules.map(module => {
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
      
      dispatch({ type: 'UPDATE_CLIENT_MODULES', payload: updatedModules });
    },
    
    createClientFromTemplate: (template, clientName) => {
      const newClient = {
        ...template,
        id: `client_${Date.now()}`,
        name: clientName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      dispatch({ type: 'ADD_CLIENT', payload: newClient });
      return newClient;
    },
    
    exportClientConfiguration: (clientId) => {
      const client = state.clients.find(c => c.id === clientId);
      if (!client) return null;
      
      const exportData = {
        client,
        exportedAt: new Date().toISOString(),
        version: '1.0'
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${client.name.replace(/\s+/g, '_')}_config.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      return exportData;
    }
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

export default ConfigContext;
