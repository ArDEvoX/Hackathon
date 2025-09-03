import React, { useState, useEffect } from 'react';
import { BarChart3, Target, TrendingUp, Settings, Bot } from 'lucide-react';
import { useAI } from '../../contexts/AIContext';
import { useModule } from '../../contexts/ModuleContext';
import KPIDashboard from './KPIDashboard';
import ModularDashboard from './ModularDashboard';

const PerformanceModule = ({ client }) => {
  const { updateContext } = useAI();
  const { moduleData, updateModuleData } = useModule();
  const [activeSubModule, setActiveSubModule] = useState('dashboard');
  const [meetingActive, setMeetingActive] = useState(false);

  // Update AI context
  useEffect(() => {
    updateContext({
      module: 'performance',
      client: client?.name,
      data: moduleData?.performance || {}
    });
  }, [client, moduleData?.performance]);

  const handleDataUpdate = (moduleType, newData) => {
    updateModuleData(moduleType, newData);
  };

  const startMeeting = () => {
    setMeetingActive(true);
  };

  const endMeeting = () => {
    setMeetingActive(false);
  };

  const subModules = [
    { id: 'dashboard', name: 'Modular Dashboard', icon: BarChart3, enabled: true },
    { id: 'kpi', name: 'KPI Dashboard (Legacy)', icon: BarChart3, enabled: true },
    { id: 'objectives', name: 'Objectives Management', icon: Target, enabled: true },
    { id: 'progress', name: 'Progress Tracking', icon: TrendingUp, enabled: true },
    { id: 'import', name: 'Data Import', icon: Settings, enabled: true }
  ];

  const enabledSubModules = subModules.filter(sub => 
    client?.modules?.find(m => m.id === 'performance')?.subModules?.find(s => s.id === sub.id)?.enabled
  );

  const renderSubModule = () => {
    switch (activeSubModule) {
      case 'dashboard':
        return (
          <ModularDashboard 
            client={client}
            data={moduleData?.performance}
            onUpdate={handleDataUpdate}
          />
        );
      case 'kpi':
        return (
          <KPIDashboard 
            client={client}
            data={moduleData?.performance}
            onUpdate={handleDataUpdate}
          />
        );
      case 'objectives':
        return (
          <div className="text-center py-12 text-gray-500">
            <Target className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Objectives Management</h3>
            <p className="text-gray-500">Feature in development</p>
          </div>
        );
      case 'progress':
        return (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Progress Tracking</h3>
            <p className="text-gray-500">Feature in development</p>
          </div>
        );
      case 'import':
        return (
          <div className="text-center py-12 text-gray-500">
            <Settings className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Data Import</h3>
            <p className="text-gray-500">Feature in development</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <BarChart3 className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Performance Module</h1>
              <p className="text-gray-600">
                KPIs, objectives and performance tracking - {client?.name}
              </p>
            </div>
          </div>

          {/* Meeting Controls */}
          <div className="flex items-center space-x-3">
            {!meetingActive ? (
              <button
                onClick={startMeeting}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <span>▶</span>
                <span>Start Analysis</span>
              </button>
            ) : (
              <button
                onClick={endMeeting}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <span>⏹</span>
                <span>End Analysis</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sub-modules Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {enabledSubModules.map((subModule) => {
            const Icon = subModule.icon;
            const isActive = activeSubModule === subModule.id;
            
            return (
              <button
                key={subModule.id}
                onClick={() => setActiveSubModule(subModule.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isActive
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex flex-col items-center space-y-2">
                  <Icon size={24} />
                  <span className="text-sm font-medium">{subModule.name}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Sub-module Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {renderSubModule()}
      </div>
    </div>
  );
};

export default PerformanceModule;
