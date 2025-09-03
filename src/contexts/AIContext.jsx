import React, { createContext, useContext, useReducer, useEffect } from 'react';
import openaiService from '../services/openaiService';

// Actions
const AI_ACTIONS = {
  INITIALIZE: 'INITIALIZE',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  ADD_MESSAGE: 'ADD_MESSAGE',
  CLEAR_MESSAGES: 'CLEAR_MESSAGES',
  SET_CONTEXT: 'SET_CONTEXT',
  ADD_INSIGHT: 'ADD_INSIGHT',
  CLEAR_INSIGHTS: 'CLEAR_INSIGHTS',
  SET_SUGGESTIONS: 'SET_SUGGESTIONS',
  TOGGLE_CHAT: 'TOGGLE_CHAT'
};

// État initial
const initialState = {
  isInitialized: false,
  isLoading: false,
  error: null,
  messages: [],
  context: {
    module: null,
    client: null,
    data: {}
  },
  insights: [],
  suggestions: [],
  isChatOpen: false,
  apiKey: null
};

// Reducer
function aiReducer(state, action) {
  switch (action.type) {
    case AI_ACTIONS.INITIALIZE:
      return {
        ...state,
        isInitialized: action.payload.success,
        apiKey: action.payload.apiKey,
        error: action.payload.success ? null : action.payload.error
      };

    case AI_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };

    case AI_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };

    case AI_ACTIONS.ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages, {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          ...action.payload
        }]
      };

    case AI_ACTIONS.CLEAR_MESSAGES:
      return {
        ...state,
        messages: []
      };

    case AI_ACTIONS.SET_CONTEXT:
      return {
        ...state,
        context: {
          ...state.context,
          ...action.payload
        }
      };

    case AI_ACTIONS.ADD_INSIGHT:
      return {
        ...state,
        insights: [...state.insights, {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          ...action.payload
        }]
      };

    case AI_ACTIONS.CLEAR_INSIGHTS:
      return {
        ...state,
        insights: []
      };

    case AI_ACTIONS.SET_SUGGESTIONS:
      return {
        ...state,
        suggestions: action.payload
      };

    case AI_ACTIONS.TOGGLE_CHAT:
      return {
        ...state,
        isChatOpen: !state.isChatOpen
      };

    default:
      return state;
  }
}

// Contexte
const AIContext = createContext();

// Provider
export function AIProvider({ children }) {
  const [state, dispatch] = useReducer(aiReducer, initialState);

  // Initialisation de l'IA
  const initializeAI = async (apiKey) => {
    try {
      const success = openaiService.initialize(apiKey);
      dispatch({
        type: AI_ACTIONS.INITIALIZE,
        payload: { success, apiKey, error: success ? null : 'Failed to initialize OpenAI' }
      });
      return success;
    } catch (error) {
      dispatch({
        type: AI_ACTIONS.INITIALIZE,
        payload: { success: false, apiKey: null, error: error.message }
      });
      return false;
    }
  };

  // Envoi d'un message à l'IA
  const sendMessage = async (message, type = 'user') => {
    if (!state.isInitialized) {
      throw new Error('AI not initialized');
    }

    // Ajouter le message utilisateur
    dispatch({
      type: AI_ACTIONS.ADD_MESSAGE,
      payload: { type, content: message, role: 'user' }
    });

    dispatch({ type: AI_ACTIONS.SET_LOADING, payload: true });

    try {
      const response = await openaiService.chatWithContext(message, state.context);
      
      if (response.success) {
        // Ajouter la réponse de l'IA
        dispatch({
          type: AI_ACTIONS.ADD_MESSAGE,
          payload: { 
            type: 'assistant', 
            content: response.content, 
            role: 'assistant',
            usage: response.usage
          }
        });
        return response.content;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      dispatch({ type: AI_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: AI_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Analyse de données
  const analyzeData = async (data, context = '') => {
    if (!state.isInitialized) {
      throw new Error('AI not initialized');
    }

    dispatch({ type: AI_ACTIONS.SET_LOADING, payload: true });

    try {
      const response = await openaiService.analyzeData(data, context);
      
      if (response.success) {
        // Ajouter l'insight
        dispatch({
          type: AI_ACTIONS.ADD_INSIGHT,
          payload: {
            type: 'analysis',
            content: response.content,
            data: data,
            context: context
          }
        });
        return response.content;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      dispatch({ type: AI_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: AI_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Génération de tâches
  const generateTasks = async (context, objectives = []) => {
    if (!state.isInitialized) {
      throw new Error('AI not initialized');
    }

    dispatch({ type: AI_ACTIONS.SET_LOADING, payload: true });

    try {
      const response = await openaiService.generateTasks(context, objectives);
      
      if (response.success) {
        let tasks = [];
        try {
          const parsed = JSON.parse(response.content);
          tasks = parsed.tasks || [];
        } catch (e) {
          // Si le JSON n'est pas valide, on retourne le contenu brut
          console.warn('Failed to parse tasks JSON:', e);
        }

        dispatch({
          type: AI_ACTIONS.ADD_INSIGHT,
          payload: {
            type: 'tasks',
            content: response.content,
            tasks: tasks,
            context: context,
            objectives: objectives
          }
        });

        return { content: response.content, tasks };
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      dispatch({ type: AI_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: AI_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Résumé de réunion
  const summarizeMeeting = async (agendaItems, notes = '') => {
    if (!state.isInitialized) {
      throw new Error('AI not initialized');
    }

    dispatch({ type: AI_ACTIONS.SET_LOADING, payload: true });

    try {
      const response = await openaiService.summarizeMeeting(agendaItems, notes);
      
      if (response.success) {
        dispatch({
          type: AI_ACTIONS.ADD_INSIGHT,
          payload: {
            type: 'meeting_summary',
            content: response.content,
            agendaItems: agendaItems,
            notes: notes
          }
        });
        return response.content;
      } else {
        throw new Error(response.error);
      }
    } catch (error) {
      dispatch({ type: AI_ACTIONS.SET_ERROR, payload: error.message });
      throw error;
    } finally {
      dispatch({ type: AI_ACTIONS.SET_LOADING, payload: false });
    }
  };

  // Mise à jour du contexte
  const updateContext = (newContext) => {
    dispatch({
      type: AI_ACTIONS.SET_CONTEXT,
      payload: newContext
    });
  };

  // Suggestions proactives
  const generateSuggestions = async (data) => {
    if (!state.isInitialized || !data) return;

    try {
      const response = await openaiService.analyzeData(data, 'Génère 3 suggestions courtes et actionnables');
      if (response.success) {
        const suggestions = response.content.split('\n').filter(s => s.trim()).slice(0, 3);
        dispatch({
          type: AI_ACTIONS.SET_SUGGESTIONS,
          payload: suggestions.map((suggestion, index) => ({
            id: Date.now() + index,
            text: suggestion.replace(/^\d+\.?\s*/, ''),
            type: 'proactive'
          }))
        });
      }
    } catch (error) {
      console.warn('Failed to generate suggestions:', error);
    }
  };

  // Actions du contexte
  const actions = {
    initializeAI,
    sendMessage,
    analyzeData,
    generateTasks,
    summarizeMeeting,
    updateContext,
    generateSuggestions,
    clearMessages: () => dispatch({ type: AI_ACTIONS.CLEAR_MESSAGES }),
    clearInsights: () => dispatch({ type: AI_ACTIONS.CLEAR_INSIGHTS }),
    toggleChat: () => dispatch({ type: AI_ACTIONS.TOGGLE_CHAT }),
    setError: (error) => dispatch({ type: AI_ACTIONS.SET_ERROR, payload: error })
  };

  // Auto-initialisation avec clé API depuis localStorage
  useEffect(() => {
    const savedApiKey = localStorage.getItem('openai_api_key');
    if (savedApiKey && !state.isInitialized) {
      initializeAI(savedApiKey);
    }
  }, []);

  // Sauvegarde de la clé API
  useEffect(() => {
    if (state.apiKey) {
      localStorage.setItem('openai_api_key', state.apiKey);
    }
  }, [state.apiKey]);

  return (
    <AIContext.Provider value={{ ...state, ...actions }}>
      {children}
    </AIContext.Provider>
  );
}

// Hook personnalisé
export function useAI() {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
}

export default AIContext;
