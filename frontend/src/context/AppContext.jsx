import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    isAuthenticated: false,
    tasks: [],
    goals: [],
    habits: [],
    sessions: [],
    expenses: [],
    journal: [],
    prefs: { name: 'Chief', sound: true, ai: true, notif: false },
    apiKeySet: false,
    loading: true,
  });

  const [toast, setToast] = useState({ msg: '', icon: '', show: false });

  const showToast = (msg, icon = '✓') => {
    setToast({ msg, icon, show: true });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const logout = () => {
    localStorage.removeItem('nexus_token');
    setState(prev => ({
        ...prev, 
        user: null, 
        isAuthenticated: false,
        tasks: [], goals: [], habits: [], sessions: [], expenses: [], journal: []
    }));
    showToast('Session Terminated', '👋');
  };

  const loadData = async () => {
    try {
      const token = localStorage.getItem('nexus_token');
      if (!token) {
        setState(prev => ({ ...prev, loading: false, isAuthenticated: false }));
        return;
      }
      const user = await api.me();
      const data = await api.fetchState();
      setState({
        user,
        isAuthenticated: true,
        tasks: data.tasks,
        goals: data.goals,
        habits: data.habits,
        sessions: data.sessions,
        expenses: data.expenses,
        journal: data.journal,
        prefs: data.prefs,
        apiKeySet: data.api_key_set,
        loading: false,
      });
    } catch (e) {
      console.error(e);
      if (e.message && (e.message.includes("token") || e.message.includes("credentials") || e.message.includes("401"))) {
        localStorage.removeItem('nexus_token');
        setState(prev => ({ ...prev, loading: false, isAuthenticated: false }));
      } else {
        showToast('Failed to load system data', '❌');
        setState(prev => ({ ...prev, loading: false, isAuthenticated: false }));
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <AppContext.Provider value={{ state, setState, loadData, toast, showToast, api, logout }}>
      {children}
    </AppContext.Provider>
  );
};
