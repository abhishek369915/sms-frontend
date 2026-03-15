const API_BASE = "http://localhost:8090/api";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

// ─── Timetable Service ────────────────────────────────────────────────────────
export const timetableService = {
  getAll: async (classId) => {
    const url = classId ? `${API_BASE}/timetables?classId=${classId}` : `${API_BASE}/timetables`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
  getWeekly: async (classId) => {
    const res = await fetch(`${API_BASE}/timetables/class/${classId}/weekly`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/timetables`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/timetables/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/timetables/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ─── Library Service ──────────────────────────────────────────────────────────
export const libraryService = {
  getBooks: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.search)   q.append("search",   params.search);
    if (params.category) q.append("category", params.category);
    const res = await fetch(`${API_BASE}/library/books?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/library/books/stats`, { headers: headers() });
    return res.json();
  },
  addBook: async (data) => {
    const res = await fetch(`${API_BASE}/library/books`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  updateBook: async (id, data) => {
    const res = await fetch(`${API_BASE}/library/books/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  deleteBook: async (id) => {
    const res = await fetch(`${API_BASE}/library/books/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  issueBook: async (data) => {
    const res = await fetch(`${API_BASE}/library/issues`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  returnBook: async (issueId) => {
    const res = await fetch(`${API_BASE}/library/issues/${issueId}/return`, { method: "POST", headers: headers() });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  getIssues: async (status) => {
    const url = status ? `${API_BASE}/library/issues?status=${status}` : `${API_BASE}/library/issues`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
};

// ─── Assignment Service ───────────────────────────────────────────────────────
export const assignmentService = {
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.search)    q.append("search",    params.search);
    if (params.status)    q.append("status",    params.status);
    if (params.className) q.append("className", params.className);
    const res = await fetch(`${API_BASE}/assignments?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/assignments/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/assignments`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/assignments/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/assignments/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  submit: async (id, data) => {
    const res = await fetch(`${API_BASE}/assignments/${id}/submit`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    return res.json();
  },
};

// ─── Notification Service ─────────────────────────────────────────────────────
export const notificationService = {
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.type)      q.append("type",      params.type);
    if (params.priority)  q.append("priority",  params.priority);
    if (params.activeOnly) q.append("activeOnly", "true");
    const res = await fetch(`${API_BASE}/notifications?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/notifications/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/notifications`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/notifications/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    return res.json();
  },
  deactivate: async (id) => {
    const res = await fetch(`${API_BASE}/notifications/${id}/deactivate`, { method: "POST", headers: headers() });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/notifications/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ─── Quiz Service ─────────────────────────────────────────────────────────────
export const quizService = {
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.status)    q.append("status",    params.status);
    if (params.className) q.append("className", params.className);
    const res = await fetch(`${API_BASE}/quizzes?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/quizzes/stats`, { headers: headers() });
    return res.json();
  },
  getById: async (id) => {
    const res = await fetch(`${API_BASE}/quizzes/${id}`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/quizzes`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/quizzes/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/quizzes/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  submitAttempt: async (id, attempt) => {
    const res = await fetch(`${API_BASE}/quizzes/${id}/attempt`, { method: "POST", headers: headers(), body: JSON.stringify(attempt) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  getResults: async (id) => {
    const res = await fetch(`${API_BASE}/quizzes/${id}/results`, { headers: headers() });
    return res.json();
  },
};