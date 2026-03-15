const API_BASE = "http://localhost:8090/api";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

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
 