const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const API_URL = `${BASE_URL}/api`;

async function fetchWrapper(endpoint, options = {}, isAuth = false) {
  const token = localStorage.getItem("nexus_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = isAuth ? `${BASE_URL}${endpoint}` : `${API_URL}${endpoint}`;
  
  const res = await fetch(url, {
    ...options,
    headers,
  });
  if (!res.ok) {
    let msg = "Network response was not ok";
    try {
      const err = await res.json();
      if (err.detail) {
        msg = Array.isArray(err.detail) ? err.detail.map(d => d.msg).join(', ') : err.detail;
      } else if (err.message) {
        msg = err.message;
      }
    } catch(e){}
    throw new Error(msg);
  }
  return await res.json();
}

export const api = {
  // Auth
  register: (data) => fetchWrapper("/auth/register", { method: "POST", body: JSON.stringify(data) }, true),
  login: (data) => fetchWrapper("/auth/login", { method: "POST", body: JSON.stringify(data) }, true),
  me: () => fetchWrapper("/auth/me", {}, true),
  forgotPassword: (data) => fetchWrapper("/auth/forgot-password", { method: "POST", body: JSON.stringify(data) }, true),

  // API
  fetchState: () => fetchWrapper("/state"),
  
  createTask: (data) => fetchWrapper("/tasks", { method: "POST", body: JSON.stringify(data) }),
  toggleTask: (id) => fetchWrapper(`/tasks/${id}`, { method: "PUT" }),
  deleteTask: (id) => fetchWrapper(`/tasks/${id}`, { method: "DELETE" }),
  
  createGoal: (data) => fetchWrapper("/goals", { method: "POST", body: JSON.stringify(data) }),
  updateGoalPct: (id, pct) => fetchWrapper(`/goals/${id}`, { method: "PUT", body: JSON.stringify(pct) }),
  deleteGoal: (id) => fetchWrapper(`/goals/${id}`, { method: "DELETE" }),
  
  createHabit: (data) => fetchWrapper("/habits", { method: "POST", body: JSON.stringify(data) }),
  toggleHabit: (id, date) => fetchWrapper(`/habits/${id}/toggle`, { method: "PUT", body: JSON.stringify({ date }) }),
  deleteHabit: (id) => fetchWrapper(`/habits/${id}`, { method: "DELETE" }),
  
  createSession: (data) => fetchWrapper("/sessions", { method: "POST", body: JSON.stringify(data) }),
  
  createExpense: (data) => fetchWrapper("/expenses", { method: "POST", body: JSON.stringify(data) }),
  deleteExpense: (id) => fetchWrapper(`/expenses/${id}`, { method: "DELETE" }),
  
  createJournal: (data) => fetchWrapper("/journal", { method: "POST", body: JSON.stringify(data) }),
  deleteJournal: (id) => fetchWrapper(`/journal/${id}`, { method: "DELETE" }),
  
  updateSettings: (prefs) => fetchWrapper("/settings", { method: "POST", body: JSON.stringify(prefs) }),
  updateApiKey: (apiKey) => fetchWrapper("/settings/apikey", { method: "POST", body: JSON.stringify({ apiKey }) }),
  
  chatWithAi: (messages) => fetchWrapper("/chat", { method: "POST", body: JSON.stringify({ messages }) }),
  generateInsight: (stats) => fetchWrapper("/chat/insight", { method: "POST", body: JSON.stringify(stats) }),
  analyzeJournal: (entries) => fetchWrapper("/journal/analyze", { method: "POST", body: JSON.stringify({ entries }) }),
};
