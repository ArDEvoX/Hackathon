// Configuration service for managing client configurations
const CONFIG_STORAGE_KEY = 'dailyKaizenConfig';
const TEMPLATES_STORAGE_KEY = 'dailyKaizenTemplates';

// Default templates
const defaultTemplates = [
  {
    id: 'manufacturing',
    name: 'Manufacturing Industry',
    description: 'Template optimized for production environments',
    modules: [
      {
        id: 'personnel',
        name: 'Personnel',
        icon: 'Users',
        description: 'Personnel management, attendance and communications',
        color: 'bg-blue-500',
        subModules: [
          { id: 'agenda', name: 'Meeting Agenda', enabled: true },
          { id: 'attendance', name: 'Attendance Tracking', enabled: true },
          { id: 'leave', name: 'Leave Management', enabled: true },
          { id: 'communication', name: 'Communication Hub', enabled: true },
          { id: 'security', name: 'Security Tracker', enabled: true }
        ]
      },
      {
        id: 'performance',
        name: 'Performance',
        icon: 'BarChart3',
        description: 'KPIs, objectives and performance tracking',
        color: 'bg-green-500',
        subModules: [
          { id: 'kpi', name: 'KPI Dashboard', enabled: true },
          { id: 'objectives', name: 'Objectives Management', enabled: true },
          { id: 'progress', name: 'Progress Tracking', enabled: true },
          { id: 'import', name: 'Data Import', enabled: true }
        ]
      },
      {
        id: 'actionplan',
        name: 'Action Plan',
        icon: 'CheckSquare',
        description: 'Task management and action plans',
        color: 'bg-purple-500',
        subModules: [
          { id: 'tasks', name: 'Task Manager', enabled: true },
          { id: 'monitor', name: 'Progress Monitor', enabled: true },
          { id: 'ai-suggestions', name: 'AI Suggestions', enabled: true },
          { id: 'export', name: 'Export Engine', enabled: true }
        ]
      }
    ],
    branding: {
      primaryColor: '#1f2937',
      secondaryColor: '#3b82f6',
      logo: null,
      companyName: 'Manufacturing Daily Kaizen'
    },
    settings: {
      language: 'en',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      defaultMeetingDuration: 30,
      autoSave: true
    }
  },
  {
    id: 'services',
    name: 'Services & Consulting',
    description: 'Template for service and consulting companies',
    modules: [
      {
        id: 'personnel',
        name: 'Personnel',
        icon: 'Users',
        description: 'Personnel management, attendance and communications',
        color: 'bg-blue-500',
        subModules: [
          { id: 'agenda', name: 'Meeting Agenda', enabled: true },
          { id: 'attendance', name: 'Attendance Tracking', enabled: false },
          { id: 'leave', name: 'Leave Management', enabled: true },
          { id: 'communication', name: 'Communication Hub', enabled: true },
          { id: 'security', name: 'Security Tracker', enabled: false }
        ]
      },
      {
        id: 'performance',
        name: 'Performance',
        icon: 'BarChart3',
        description: 'KPIs, objectives and performance tracking',
        color: 'bg-green-500',
        subModules: [
          { id: 'kpi', name: 'KPI Dashboard', enabled: true },
          { id: 'objectives', name: 'Objectives Management', enabled: true },
          { id: 'progress', name: 'Progress Tracking', enabled: true },
          { id: 'import', name: 'Data Import', enabled: false }
        ]
      },
      {
        id: 'actionplan',
        name: 'Action Plan',
        icon: 'CheckSquare',
        description: 'Task management and action plans',
        color: 'bg-purple-500',
        subModules: [
          { id: 'tasks', name: 'Task Manager', enabled: true },
          { id: 'monitor', name: 'Progress Monitor', enabled: true },
          { id: 'ai-suggestions', name: 'AI Suggestions', enabled: true },
          { id: 'export', name: 'Export Engine', enabled: true }
        ]
      }
    ],
    branding: {
      primaryColor: '#059669',
      secondaryColor: '#f59e0b',
      logo: null,
      companyName: 'Services Daily Kaizen'
    },
    settings: {
      language: 'en',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      defaultMeetingDuration: 45,
      autoSave: true
    }
  },
  {
    id: 'retail',
    name: 'Commerce & Retail',
    description: 'Template for retail and commerce companies',
    modules: [
      {
        id: 'personnel',
        name: 'Personnel',
        icon: 'Users',
        description: 'Personnel management, attendance and communications',
        color: 'bg-blue-500',
        subModules: [
          { id: 'agenda', name: 'Meeting Agenda', enabled: true },
          { id: 'attendance', name: 'Attendance Tracking', enabled: true },
          { id: 'leave', name: 'Leave Management', enabled: true },
          { id: 'communication', name: 'Communication Hub', enabled: true },
          { id: 'security', name: 'Security Tracker', enabled: true }
        ]
      },
      {
        id: 'performance',
        name: 'Performance',
        icon: 'BarChart3',
        description: 'KPIs, objectives and performance tracking',
        color: 'bg-green-500',
        subModules: [
          { id: 'kpi', name: 'KPI Dashboard', enabled: true },
          { id: 'objectives', name: 'Objectives Management', enabled: true },
          { id: 'progress', name: 'Progress Tracking', enabled: false },
          { id: 'import', name: 'Data Import', enabled: true }
        ]
      },
      {
        id: 'actionplan',
        name: 'Action Plan',
        icon: 'CheckSquare',
        description: 'Task management and action plans',
        color: 'bg-purple-500',
        subModules: [
          { id: 'tasks', name: 'Task Manager', enabled: true },
          { id: 'monitor', name: 'Progress Monitor', enabled: false },
          { id: 'ai-suggestions', name: 'AI Suggestions', enabled: false },
          { id: 'export', name: 'Export Engine', enabled: true }
        ]
      }
    ],
    branding: {
      primaryColor: '#dc2626',
      secondaryColor: '#f59e0b',
      logo: null,
      companyName: 'Retail Daily Kaizen'
    },
    settings: {
      language: 'en',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      defaultMeetingDuration: 20,
      autoSave: true
    }
  }
];

// Load client configuration from localStorage
export const loadClientConfiguration = () => {
  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return null;
  } catch (error) {
    console.error('Error loading client configuration:', error);
    return null;
  }
};

// Save client configuration to localStorage
export const saveClientConfiguration = (config) => {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({
      ...config,
      lastUpdated: new Date().toISOString()
    }));
    return true;
  } catch (error) {
    console.error('Error saving client configuration:', error);
    return false;
  }
};

// Load templates from localStorage or return defaults
export const loadTemplates = () => {
  try {
    const stored = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (stored) {
      const templates = JSON.parse(stored);
      // Merge with default templates (in case new defaults were added)
      const mergedTemplates = [...defaultTemplates];
      templates.forEach(template => {
        const existingIndex = mergedTemplates.findIndex(t => t.id === template.id);
        if (existingIndex >= 0) {
          mergedTemplates[existingIndex] = template;
        } else {
          mergedTemplates.push(template);
        }
      });
      return mergedTemplates;
    }
    return defaultTemplates;
  } catch (error) {
    console.error('Error loading templates:', error);
    return defaultTemplates;
  }
};

// Save templates to localStorage
export const saveTemplates = (templates) => {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    return true;
  } catch (error) {
    console.error('Error saving templates:', error);
    return false;
  }
};

// Create a new client from template
export const createClientFromTemplate = (templateId, clientName, customizations = {}) => {
  const templates = loadTemplates();
  const template = templates.find(t => t.id === templateId);
  
  if (!template) {
    throw new Error(`Template with id ${templateId} not found`);
  }
  
  const newClient = {
    id: `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: clientName,
    templateId: templateId,
    modules: JSON.parse(JSON.stringify(template.modules)), // Deep clone
    branding: { ...template.branding, ...customizations.branding },
    settings: { ...template.settings, ...customizations.settings },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  return newClient;
};

// Export client configuration to file
export const exportClientConfiguration = (client) => {
  const exportData = {
    client,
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
  link.download = `${client.name.replace(/\s+/g, '_')}_config.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  return exportData;
};

// Import client configuration from file
export const importClientConfiguration = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target.result);
        
        // Validate import data
        if (!importData.client || importData.type !== 'dailyKaizenClientConfig') {
          throw new Error('Invalid configuration file format');
        }
        
        // Update client ID and timestamps
        const importedClient = {
          ...importData.client,
          id: `client_${Date.now()}_imported`,
          importedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        resolve(importedClient);
      } catch (error) {
        reject(new Error(`Error parsing configuration file: ${error.message}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Error reading configuration file'));
    };
    
    reader.readAsText(file);
  });
};

// Clear all stored data (for reset/cleanup)
export const clearAllData = () => {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    localStorage.removeItem(TEMPLATES_STORAGE_KEY);
    localStorage.removeItem('dailyKaizenMeetings');
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

// Get default templates
export const getDefaultTemplates = () => {
  return defaultTemplates;
};

// Validate client configuration
export const validateClientConfiguration = (client) => {
  const errors = [];
  
  if (!client.id) errors.push('Client ID is required');
  if (!client.name) errors.push('Client name is required');
  if (!client.modules || !Array.isArray(client.modules)) {
    errors.push('Client modules must be an array');
  }
  
  // Validate modules structure
  if (client.modules) {
    client.modules.forEach((module, index) => {
      if (!module.id) errors.push(`Module ${index} is missing ID`);
      if (!module.name) errors.push(`Module ${index} is missing name`);
      if (!module.subModules || !Array.isArray(module.subModules)) {
        errors.push(`Module ${index} subModules must be an array`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
