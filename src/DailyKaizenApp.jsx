import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Building2, Users, BarChart3, CheckSquare, Settings, User } from 'lucide-react';

// Context Providers
import { ConfigProvider } from './contexts/ConfigContext';
import { ModuleProvider } from './contexts/ModuleContext';
import { AIProvider } from './contexts/AIContext';

// Layout Components
import Navigation from './components/layout/Navigation';
import Header from './components/layout/Header';
import ClientSelector from './components/layout/ClientSelector';

// Module Components
import PersonnelModule from './components/personnel/PersonnelModule';
import PerformanceModule from './components/performance/PerformanceModule';
import ActionPlanModule from './components/actionplan/ActionPlanModule';
import ConfigurationPanel from './components/common/ConfigurationPanel';

// AI Components
import AIChat from './components/ai/AIChat';
import AISettings from './components/ai/AISettings';

// Services
import { loadClientConfiguration, saveClientConfiguration } from './services/configService';

const DailyKaizenApp = () => {
  const [currentClient, setCurrentClient] = useState(null);
  const [isConfigMode, setIsConfigMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAISettings, setShowAISettings] = useState(false);

  // Available modules configuration
  const availableModules = [
    {
      id: 'personnel',
      name: 'Personnel',
      icon: Users,
      description: 'Personnel management, attendance and communications',
      color: 'bg-blue-500',
      subModules: [
        { id: 'agenda', name: 'Meeting Agenda', enabled: true },
        { id: 'attendance', name: 'Attendance Tracking', enabled: true },
        { id: 'leave', name: 'Leave Management', enabled: true },
        { id: 'communication', name: 'Communication Hub', enabled: true }
      ]
    },
    {
      id: 'performance',
      name: 'Performance',
      icon: BarChart3,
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
      icon: CheckSquare,
      description: 'Task management and action plans',
      color: 'bg-purple-500',
      subModules: [
        { id: 'tasks', name: 'Task Manager', enabled: true },
        { id: 'monitor', name: 'Progress Monitor', enabled: true },
        { id: 'ai-suggestions', name: 'AI Suggestions', enabled: true },
        { id: 'export', name: 'Export Engine', enabled: true }
      ]
    }
  ];

  // Load configuration on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Try to load last used client or default configuration
        const savedConfig = loadClientConfiguration();
        if (savedConfig && savedConfig.lastClient) {
          setCurrentClient(savedConfig.lastClient);
        } else {
          // Create default client configuration
          const defaultClient = {
            id: 'default',
            name: 'Default Client',
            modules: availableModules,
            branding: {
              primaryColor: '#1f2937',
              secondaryColor: '#f59e0b',
              logo: null,
              companyName: 'Daily Kaizen'
            },
            settings: {
              language: 'en',
              timezone: 'America/New_York',
              dateFormat: 'MM/DD/YYYY'
            }
          };
          setCurrentClient(defaultClient);
          saveClientConfiguration({ lastClient: defaultClient, clients: [defaultClient] });
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const handleClientChange = (client) => {
    setCurrentClient(client);
    const config = loadClientConfiguration();
    saveClientConfiguration({ ...config, lastClient: client });
  };

  const toggleConfigMode = () => {
    setIsConfigMode(!isConfigMode);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Daily Kaizen...</p>
        </div>
      </div>
    );
  }

  return (
    <AIProvider>
      <ConfigProvider initialClient={currentClient}>
        <ModuleProvider availableModules={availableModules}>
          <Router>
            <div className="min-h-screen bg-gray-50">
              {/* Header */}
              <Header 
                currentClient={currentClient}
                onConfigToggle={toggleConfigMode}
                isConfigMode={isConfigMode}
                onAISettingsOpen={() => setShowAISettings(true)}
              />

              {/* Client Selector */}
              <ClientSelector 
                currentClient={currentClient}
                onClientChange={handleClientChange}
              />

              <div className="flex">
                {/* Navigation Sidebar */}
                <Navigation 
                  currentClient={currentClient}
                  isConfigMode={isConfigMode}
                />

                {/* Main Content */}
                <main className="flex-1 p-6">
                  {isConfigMode ? (
                    <ConfigurationPanel 
                      currentClient={currentClient}
                      onClientUpdate={handleClientChange}
                      availableModules={availableModules}
                    />
                  ) : (
                    <Routes>
                      <Route path="/" element={<Navigate to="/personnel" replace />} />
                      <Route 
                        path="/personnel" 
                        element={<PersonnelModule client={currentClient} />} 
                      />
                      <Route 
                        path="/performance" 
                        element={<PerformanceModule client={currentClient} />} 
                      />
                      <Route 
                        path="/actionplan" 
                        element={<ActionPlanModule client={currentClient} />} 
                      />
                    </Routes>
                  )}
                </main>
              </div>

              {/* AI Components */}
              <AIChat />
              <AISettings 
                isOpen={showAISettings}
                onClose={() => setShowAISettings(false)}
              />
            </div>
          </Router>
        </ModuleProvider>
      </ConfigProvider>
    </AIProvider>
  );
};

export default DailyKaizenApp;
