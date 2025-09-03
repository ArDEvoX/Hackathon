import React, { createContext, useContext, useReducer, useEffect } from 'react';

const ModuleContext = createContext();

// Module reducer
const moduleReducer = (state, action) => {
  switch (action.type) {
    case 'SET_AVAILABLE_MODULES':
      return {
        ...state,
        availableModules: action.payload
      };
    
    case 'SET_ACTIVE_MODULE':
      return {
        ...state,
        activeModule: action.payload
      };
    
    case 'UPDATE_MODULE_DATA':
      return {
        ...state,
        moduleData: {
          ...state.moduleData,
          [action.payload.moduleId]: {
            ...state.moduleData[action.payload.moduleId],
            ...action.payload.data
          }
        }
      };
    
    case 'SET_MODULE_LOADING':
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.moduleId]: action.payload.isLoading
        }
      };
    
    case 'SET_MODULE_ERROR':
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.moduleId]: action.payload.error
        }
      };
    
    case 'CLEAR_MODULE_ERROR':
      const newErrors = { ...state.errors };
      delete newErrors[action.payload.moduleId];
      return {
        ...state,
        errors: newErrors
      };
    
    case 'RESET_MODULE_DATA':
      const newModuleData = { ...state.moduleData };
      delete newModuleData[action.payload.moduleId];
      return {
        ...state,
        moduleData: newModuleData
      };
    
    case 'SET_MEETING_DATA':
      return {
        ...state,
        currentMeeting: action.payload
      };
    
    case 'UPDATE_MEETING_DATA':
      return {
        ...state,
        currentMeeting: {
          ...state.currentMeeting,
          ...action.payload
        }
      };
    
    case 'CLEAR_MEETING_DATA':
      return {
        ...state,
        currentMeeting: null
      };
    
    default:
      return state;
  }
};

export const ModuleProvider = ({ children, availableModules }) => {
  const [state, dispatch] = useReducer(moduleReducer, {
    availableModules: availableModules || [],
    activeModule: null,
    moduleData: {},
    loading: {},
    errors: {},
    currentMeeting: null
  });

  // Initialize available modules
  useEffect(() => {
    if (availableModules) {
      dispatch({ type: 'SET_AVAILABLE_MODULES', payload: availableModules });
    }
  }, [availableModules]);

  // Context actions
  const actions = {
    setActiveModule: (moduleId) => {
      dispatch({ type: 'SET_ACTIVE_MODULE', payload: moduleId });
    },
    
    updateModuleData: (moduleId, data) => {
      dispatch({ 
        type: 'UPDATE_MODULE_DATA', 
        payload: { moduleId, data } 
      });
    },
    
    setModuleLoading: (moduleId, isLoading) => {
      dispatch({ 
        type: 'SET_MODULE_LOADING', 
        payload: { moduleId, isLoading } 
      });
    },
    
    setModuleError: (moduleId, error) => {
      dispatch({ 
        type: 'SET_MODULE_ERROR', 
        payload: { moduleId, error } 
      });
    },
    
    clearModuleError: (moduleId) => {
      dispatch({ type: 'CLEAR_MODULE_ERROR', payload: { moduleId } });
    },
    
    resetModuleData: (moduleId) => {
      dispatch({ type: 'RESET_MODULE_DATA', payload: { moduleId } });
    },
    
    // Meeting management
    startMeeting: (meetingData) => {
      const meeting = {
        id: `meeting_${Date.now()}`,
        startTime: new Date().toISOString(),
        ...meetingData
      };
      dispatch({ type: 'SET_MEETING_DATA', payload: meeting });
      return meeting;
    },
    
    updateMeeting: (updates) => {
      dispatch({ type: 'UPDATE_MEETING_DATA', payload: updates });
    },
    
    endMeeting: () => {
      if (state.currentMeeting) {
        const endedMeeting = {
          ...state.currentMeeting,
          endTime: new Date().toISOString(),
          duration: Date.now() - new Date(state.currentMeeting.startTime).getTime()
        };
        
        // Save meeting to localStorage or Firebase
        const savedMeetings = JSON.parse(localStorage.getItem('dailyKaizenMeetings') || '[]');
        savedMeetings.push(endedMeeting);
        localStorage.setItem('dailyKaizenMeetings', JSON.stringify(savedMeetings));
        
        dispatch({ type: 'CLEAR_MEETING_DATA' });
        return endedMeeting;
      }
      return null;
    },
    
    // Personnel module specific actions
    updateAgenda: (agendaItems) => {
      actions.updateModuleData('personnel', { agenda: agendaItems });
    },
    
    updateAttendance: (attendanceData) => {
      actions.updateModuleData('personnel', { attendance: attendanceData });
    },
    
    addCommunication: (communication) => {
      const currentComms = state.moduleData.personnel?.communications || [];
      actions.updateModuleData('personnel', { 
        communications: [...currentComms, communication] 
      });
    },
    
    // Performance module specific actions
    updateKPIs: (kpiData) => {
      actions.updateModuleData('performance', { kpis: kpiData });
    },
    
    updateObjectives: (objectives) => {
      actions.updateModuleData('performance', { objectives });
    },
    
    // Action Plan module specific actions
    updateTasks: (tasks) => {
      actions.updateModuleData('actionplan', { tasks });
    },
    
    addTask: (task) => {
      const currentTasks = state.moduleData.actionplan?.tasks || [];
      const newTask = {
        id: `task_${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'pending',
        ...task
      };
      actions.updateModuleData('actionplan', { 
        tasks: [...currentTasks, newTask] 
      });
      return newTask;
    },
    
    updateTask: (taskId, updates) => {
      const currentTasks = state.moduleData.actionplan?.tasks || [];
      const updatedTasks = currentTasks.map(task =>
        task.id === taskId 
          ? { ...task, ...updates, updatedAt: new Date().toISOString() }
          : task
      );
      actions.updateModuleData('actionplan', { tasks: updatedTasks });
    },
    
    deleteTask: (taskId) => {
      const currentTasks = state.moduleData.actionplan?.tasks || [];
      const filteredTasks = currentTasks.filter(task => task.id !== taskId);
      actions.updateModuleData('actionplan', { tasks: filteredTasks });
    },
    
    // Utility functions
    getModuleData: (moduleId) => {
      return state.moduleData[moduleId] || {};
    },
    
    isModuleLoading: (moduleId) => {
      return state.loading[moduleId] || false;
    },
    
    getModuleError: (moduleId) => {
      return state.errors[moduleId] || null;
    },
    
    getEnabledSubModules: (moduleId, clientModules) => {
      const module = clientModules?.find(m => m.id === moduleId);
      return module?.subModules?.filter(sub => sub.enabled) || [];
    }
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <ModuleContext.Provider value={value}>
      {children}
    </ModuleContext.Provider>
  );
};

export const useModule = () => {
  const context = useContext(ModuleContext);
  if (!context) {
    throw new Error('useModule must be used within a ModuleProvider');
  }
  return context;
};

export default ModuleContext;
