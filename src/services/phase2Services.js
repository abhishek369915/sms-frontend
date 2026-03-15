const API_BASE = "http://localhost:8090";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

// ── Homework Service ──────────────────────────────────────────────────────────
export const homeworkService = {
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.search)    q.append("search",    params.search);
    if (params.className) q.append("className", params.className);
    if (params.status)    q.append("status",    params.status);
    if (params.teacherId) q.append("teacherId", params.teacherId);
    if (params.grade)     q.append("grade",     params.grade);
    const res = await fetch(`${API_BASE}/api/homework?${q}`, { headers: headers() });
    return res.json();
  },
  getForStudent: async (className, grade = 0) => {
    const res = await fetch(`${API_BASE}/api/homework/student?className=${className}&grade=${grade}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/homework/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/api/homework`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/api/homework/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  submit: async (id, submission) => {
    const res = await fetch(`${API_BASE}/api/homework/${id}/submit`, {
      method: "POST", headers: headers(), body: JSON.stringify(submission),
    });
    return res.json();
  },
  grade: async (id, studentId, marks, remarks) => {
    const res = await fetch(`${API_BASE}/api/homework/${id}/grade/${studentId}`, {
      method: "POST", headers: headers(), body: JSON.stringify({ marks, remarks }),
    });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/api/homework/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ── Parent Service ────────────────────────────────────────────────────────────
export const parentService = {
  register: async (data) => {
    const res = await fetch(`${API_BASE}/api/parents`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  getAll: async () => {
    const res = await fetch(`${API_BASE}/api/parents`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/parents/stats`, { headers: headers() });
    return res.json();
  },
  getByUserId: async (userId) => {
    const res = await fetch(`${API_BASE}/api/parents/by-user/${userId}`, { headers: headers() });
    return res.json();
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/api/parents/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  getChildren: async (parentId) => {
    const res = await fetch(`${API_BASE}/api/parent-portal/${parentId}/children`, { headers: headers() });
    return res.json();
  },
  getChildDashboard: async (studentId) => {
    const res = await fetch(`${API_BASE}/api/parent-portal/child/${studentId}`, { headers: headers() });
    return res.json();
  },
};