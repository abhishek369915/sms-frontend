const API_BASE = "http://localhost:8090/api";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

// ─── Teacher Service ──────────────────────────────────────────────────────────
export const teacherService = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.status) query.append("status", params.status);
    const res = await fetch(`${API_BASE}/teachers?${query}`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch teachers");
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/teachers/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/teachers`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create teacher");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/teachers/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update teacher");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/teachers/${id}`, { method: "DELETE", headers: headers() });
    if (!res.ok) throw new Error("Failed to delete teacher");
    return res.json();
  },
};

// ─── Class Service ────────────────────────────────────────────────────────────
export const classService = {
  getAll: async () => {
    const res = await fetch(`${API_BASE}/classes`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch classes");
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/classes/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/classes`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create class");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/classes/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update class");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/classes/${id}`, { method: "DELETE", headers: headers() });
    if (!res.ok) throw new Error("Failed to delete class");
    return res.json();
  },
  getAllSubjects: async () => {
    const res = await fetch(`${API_BASE}/subjects`, { headers: headers() });
    return res.json();
  },
  createSubject: async (data) => {
    const res = await fetch(`${API_BASE}/subjects`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create subject");
    return json;
  },
  deleteSubject: async (id) => {
    const res = await fetch(`${API_BASE}/subjects/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ─── Student Service ──────────────────────────────────────────────────────────
export const studentService = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.className) query.append("className", params.className);
    if (params.grade) query.append("grade", params.grade);
    if (params.status) query.append("status", params.status);
    const res = await fetch(`${API_BASE}/students?${query}`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch students");
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/students/stats`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/students`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create student");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update student");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/students/${id}`, {
      method: "DELETE", headers: headers(),
    });
    if (!res.ok) throw new Error("Failed to delete student");
    return res.json();
  },
};

// ─── Attendance Service ───────────────────────────────────────────────────────
export const attendanceService = {
  mark: async (data) => {
    const res = await fetch(`${API_BASE}/attendance/mark`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to mark attendance");
    return json;
  },
  markBulk: async (records) => {
    const res = await fetch(`${API_BASE}/attendance/mark-bulk`, { method: "POST", headers: headers(), body: JSON.stringify(records) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to mark bulk attendance");
    return json;
  },
  getByStudent: async (studentId) => {
    const res = await fetch(`${API_BASE}/attendance/student/${studentId}`, { headers: headers() });
    return res.json();
  },
  getStudentReport: async (studentId, from, to) => {
    const res = await fetch(`${API_BASE}/attendance/student/${studentId}/report?from=${from}&to=${to}`, { headers: headers() });
    return res.json();
  },
  getByClassAndDate: async (classId, date) => {
    const res = await fetch(`${API_BASE}/attendance/class/${classId}?date=${date}`, { headers: headers() });
    return res.json();
  },
  getClassSummary: async (classId, date) => {
    const res = await fetch(`${API_BASE}/attendance/class/${classId}/summary?date=${date}`, { headers: headers() });
    return res.json();
  },
  update: async (id, status, remarks) => {
    const res = await fetch(`${API_BASE}/attendance/${id}`, {
      method: "PUT", headers: headers(),
      body: JSON.stringify({ status, remarks }),
    });
    return res.json();
  },
};