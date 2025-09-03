import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Users, BarChart3, CheckSquare, Settings, Home, Clock } from 'lucide-react';
import { useModule } from '../../contexts/ModuleContext';

const Navigation = ({ currentClient, isConfigMode }) => {
  const location = useLocation();
  const { currentMeeting } = useModule();

  // Get enabled modules for current client
  const getEnabledModules = () => {
    if (!currentClient?.modules) return [];
    
    return currentClient.modules.filter(module => 
      module.subModules?.some(sub => sub.enabled)
    );
  };

  const enabledModules = getEnabledModules();

  // Icon mapping
  const iconMap = {
    Users,
    BarChart3,
    CheckSquare,
    Settings
  };

  if (isConfigMode) {
    return (
      <nav className="w-64 bg-white border-r border-gray-200 h-screen overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-6">
            <Settings className="text-blue-600" size={20} />
            <h2 className="font-semibold text-gray-900">Configuration</h2>
          </div>
          
          <div className="space-y-2">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800 font-medium">
                Configuration Mode Active
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Configure modules and sub-modules for this client
              </p>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="w-64 bg-white border-r border-gray-200 h-screen overflow-y-auto">
      <div className="p-4">
        {/* Meeting Status */}
        {currentMeeting && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-800">
                Meeting in Progress
              </span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Started at {new Date(currentMeeting.startTime).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}

        {/* Navigation Links */}
        <div className="space-y-2">
          {/* Dashboard/Home */}
          <NavLink
            to="/"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive || location.pathname === '/'
                  ? 'bg-blue-100 text-blue-700 border border-blue-200'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <Home size={20} />
            <span className="font-medium">Dashboard</span>
          </NavLink>

          {/* Module Navigation */}
          {enabledModules.map((module) => {
            const IconComponent = iconMap[module.icon] || CheckSquare;
            const isActive = location.pathname.includes(`/${module.id}`);
            const enabledSubModules = module.subModules?.filter(sub => sub.enabled) || [];
            
            return (
              <div key={module.id} className="space-y-1">
                <NavLink
                  to={`/${module.id}`}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                >
                  <IconComponent size={20} />
                  <div className="flex-1">
                    <span className="font-medium">{module.name}</span>
                    <div className="text-xs text-gray-500">
                      {enabledSubModules.length} sub-modules
                    </div>
                  </div>
                </NavLink>

                {/* Sub-modules (shown when module is active) */}
                {isActive && enabledSubModules.length > 0 && (
                  <div className="ml-8 space-y-1">
                    {enabledSubModules.map((subModule) => (
                      <div
                        key={subModule.id}
                        className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-600"
                      >
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                        <span>{subModule.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Client Info */}
        {currentClient && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="p-3 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                Current Client
              </h3>
              <p className="text-sm text-gray-700">{currentClient.name}</p>
              <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                <span>{enabledModules.length} modules</span>
                <span>
                  {enabledModules.reduce((total, module) => 
                    total + (module.subModules?.filter(sub => sub.enabled).length || 0), 0
                  )} features
                </span>
              </div>
              
              {/* Template Info */}
              {currentClient.templateId && (
                <div className="mt-2 text-xs text-gray-500">
                  Template: {currentClient.templateId}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 space-y-2">
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Quick Actions
          </h3>
          
          <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <Clock size={16} />
            <span>New Meeting</span>
          </button>
          
          <button className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <CheckSquare size={16} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center">
            Daily Kaizen v1.0
            <br />
            Modular Application
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
