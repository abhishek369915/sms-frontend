const API_BASE = "http://localhost:8090";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

// ── Admission Service ─────────────────────────────────────────────────────────
export const admissionService = {
  submit: async (data) => {
    const res = await fetch(`${API_BASE}/public/admissions`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Submission failed");
    return json;
  },
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.status) q.append("status", params.status);
    if (params.grade)  q.append("grade",  params.grade);
    const res = await fetch(`${API_BASE}/api/admissions?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/admissions/stats`, { headers: headers() });
    return res.json();
  },
  updateStatus: async (id, status, notes) => {
    const res = await fetch(`${API_BASE}/api/admissions/${id}/status`, {
      method: "PUT", headers: headers(), body: JSON.stringify({ status, notes }),
    });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/api/admissions/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ── Transport Service ─────────────────────────────────────────────────────────
export const transportService = {
  getAll: async (status) => {
    const url = status ? `${API_BASE}/api/transport?status=${status}` : `${API_BASE}/api/transport`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/transport/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/api/transport`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/api/transport/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/api/transport/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  assignStudent: async (routeId, studentId) => {
    const res = await fetch(`${API_BASE}/api/transport/${routeId}/assign/${studentId}`, {
      method: "POST", headers: headers(),
    });
    return res.json();
  },
};

// ── Payroll Service ───────────────────────────────────────────────────────────
export const payrollService = {
  getAll: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.append("search", params.search);
    if (params.status) q.append("status", params.status);
    if (params.month)  q.append("month",  params.month);
    if (params.year)   q.append("year",   params.year);
    const res = await fetch(`${API_BASE}/api/payroll?${q}`, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/payroll/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/api/payroll`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/api/payroll/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  processPayment: async (id, paymentMode, transactionId) => {
    const res = await fetch(`${API_BASE}/api/payroll/${id}/pay`, {
      method: "POST", headers: headers(), body: JSON.stringify({ paymentMode, transactionId }),
    });
    return res.json();
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/api/payroll/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
};

// ── Student Portal Service ────────────────────────────────────────────────────
export const studentPortalService = {
  getDashboard: async (studentId) => {
    const res = await fetch(`${API_BASE}/api/student-portal/${studentId}/dashboard`, { headers: headers() });
    return res.json();
  },
  getAttendance: async (studentId) => {
    const res = await fetch(`${API_BASE}/api/student-portal/${studentId}/attendance`, { headers: headers() });
    return res.json();
  },
  getAcademicReport: async (studentId, academicYear) => {
    const url = academicYear
      ? `${API_BASE}/api/student-portal/${studentId}/academic-report?academicYear=${academicYear}`
      : `${API_BASE}/api/student-portal/${studentId}/academic-report`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
};