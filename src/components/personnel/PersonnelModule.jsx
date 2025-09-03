import React, { useState, useEffect } from 'react';
import { Users, Calendar, UserCheck, MessageSquare, Clock, Play, Square, Shield } from 'lucide-react';
import { useModule } from '../../contexts/ModuleContext';

// Personnel sub-components
import MeetingAgenda from './MeetingAgenda';
import AttendanceTracker from './AttendanceTracker';
import LeaveManager from './LeaveManager';
import CommunicationHub from './CommunicationHub';
import SecurityTracker from './SecurityTracker';

const PersonnelModule = ({ client }) => {
  const [activeSubModule, setActiveSubModule] = useState('agenda');
  const { 
    currentMeeting, 
    startMeeting, 
    endMeeting, 
    updateMeeting,
    getEnabledSubModules,
    getModuleData,
    updateModuleData
  } = useModule();

  // Get enabled sub-modules for this client
  const enabledSubModules = getEnabledSubModules('personnel', client?.modules);
  const personnelData = getModuleData('personnel');

  // Set default active sub-module to first enabled one
  useEffect(() => {
    if (enabledSubModules.length > 0 && !enabledSubModules.find(sub => sub.id === activeSubModule)) {
      setActiveSubModule(enabledSubModules[0].id);
    }
  }, [enabledSubModules, activeSubModule]);

  const handleStartMeeting = () => {
    const meetingData = {
      type: 'daily_kaizen',
      clientId: client?.id,
      clientName: client?.name,
      modules: ['personnel'],
      agenda: personnelData.agenda || [],
      attendees: personnelData.attendance || {}
    };
    
    startMeeting(meetingData);
  };

  const handleEndMeeting = () => {
    const endedMeeting = endMeeting();
    if (endedMeeting) {
      // Update module data with meeting results
      updateModuleData('personnel', {
        ...personnelData,
        lastMeeting: endedMeeting
      });
    }
  };

  // Sub-module configuration
  const subModuleConfig = {
    agenda: {
      id: 'agenda',
      name: 'Meeting Agenda',
      icon: Calendar,
      component: MeetingAgenda
    },
    attendance: {
      id: 'attendance',
      name: 'Attendance Tracking',
      icon: UserCheck,
      component: AttendanceTracker
    },
    leave: {
      id: 'leave',
      name: 'Leave Management',
      icon: Clock,
      component: LeaveManager
    },
    communication: {
      id: 'communication',
      name: 'Communication Hub',
      icon: MessageSquare,
      component: CommunicationHub
    },
    security: {
      id: 'security',
      name: 'Security Tracker',
      icon: Shield,
      component: SecurityTracker
    }
  };

  // Get current sub-module component
  const getCurrentComponent = () => {
    const config = subModuleConfig[activeSubModule];
    if (!config) return null;
    
    const Component = config.component;
    return <Component client={client} data={personnelData} onUpdate={updateModuleData} />;
  };

  if (enabledSubModules.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Personnel Module Disabled</h3>
          <p className="text-gray-500">
            No sub-modules are enabled for this client.
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Enable sub-modules in client configuration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Personnel Module</h1>
              <p className="text-gray-600">
                Personnel management, attendance and communications - {client?.name}
              </p>
            </div>
          </div>

          {/* Meeting Controls */}
          <div className="flex items-center space-x-3">
            {currentMeeting ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-800">
                    Meeting in progress
                  </span>
                </div>
                <button
                  onClick={handleEndMeeting}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Square size={16} />
                  <span>End</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleStartMeeting}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Play size={16} />
                <span>Start Meeting</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-module Navigation */}
        <div className="mt-6 border-t border-gray-200 pt-4">
          <nav className="flex space-x-1">
            {enabledSubModules.map((subModule) => {
              const config = subModuleConfig[subModule.id];
              if (!config) return null;
              
              const IconComponent = config.icon;
              const isActive = activeSubModule === subModule.id;
              
              return (
                <button
                  key={subModule.id}
                  onClick={() => setActiveSubModule(subModule.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <IconComponent size={16} />
                  <span className="font-medium">{config.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sub-module Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {getCurrentComponent()}
      </div>

      {/* Meeting Summary (if meeting ended recently) */}
      {personnelData.lastMeeting && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Last Meeting
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Date:</span>
              <p className="font-medium">
                {new Date(personnelData.lastMeeting.startTime).toLocaleDateString('en-US')}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Duration:</span>
              <p className="font-medium">
                {Math.round(personnelData.lastMeeting.duration / 60000)} minutes
              </p>
            </div>
            <div>
              <span className="text-gray-500">Participants:</span>
              <p className="font-medium">
                {Object.keys(personnelData.lastMeeting.attendees || {}).length} people
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonnelModule;
