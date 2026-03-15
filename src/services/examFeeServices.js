const API_BASE = "http://localhost:8090/api";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

// ─── Exam Service ─────────────────────────────────────────────────────────────
export const examService = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search)   query.append("search",   params.search);
    if (params.status)   query.append("status",   params.status);
    if (params.examType) query.append("examType", params.examType);
    if (params.grade)    query.append("grade",    params.grade);
    const res = await fetch(`${API_BASE}/exams?${query}`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch exams");
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/exams/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/exams`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create exam");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/exams/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update exam");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/exams/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  addMark: async (examId, data) => {
    const res = await fetch(`${API_BASE}/exams/${examId}/marks`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to add mark");
    return json;
  },
  updateMark: async (markId, data) => {
    const res = await fetch(`${API_BASE}/exams/marks/${markId}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    return res.json();
  },
  getMarksByExam: async (examId) => {
    const res = await fetch(`${API_BASE}/exams/${examId}/marks`, { headers: headers() });
    return res.json();
  },
  getMarksByStudent: async (studentId) => {
    const res = await fetch(`${API_BASE}/exams/student/${studentId}/marks`, { headers: headers() });
    return res.json();
  },
  getReportCard: async (studentId, academicYear) => {
    const query = academicYear ? `?academicYear=${academicYear}` : "";
    const res = await fetch(`${API_BASE}/exams/report/${studentId}${query}`, { headers: headers() });
    return res.json();
  },
  getAnalytics: async (examId) => {
    const res = await fetch(`${API_BASE}/exams/${examId}/analytics`, { headers: headers() });
    return res.json();
  },
};

// ─── Fee Service ──────────────────────────────────────────────────────────────
export const feeService = {
  getAll: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search)  query.append("search",  params.search);
    if (params.status)  query.append("status",  params.status);
    if (params.feeType) query.append("feeType", params.feeType);
    const res = await fetch(`${API_BASE}/fees?${query}`, { headers: headers() });
    if (!res.ok) throw new Error("Failed to fetch fees");
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/fees/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/fees`, { method: "POST", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create fee");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/fees/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update fee");
    return json;
  },
  collectPayment: async (id, amount, paymentMode, transactionId) => {
    const res = await fetch(`${API_BASE}/fees/${id}/collect`, {
      method: "POST", headers: headers(),
      body: JSON.stringify({ amount, paymentMode, transactionId }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to collect payment");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/fees/${id}`, { method: "DELETE", headers: headers() });
    return res.json();
  },
  getByStudent: async (studentId) => {
    const res = await fetch(`${API_BASE}/fees/student/${studentId}`, { headers: headers() });
    return res.json();
  },
};