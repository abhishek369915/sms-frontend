const API_BASE = "http://localhost:8090";

export const landingService = {
  getPageData: async () => {
    const res = await fetch(`${API_BASE}/public/school`);
    return res.json();
  },
  getSection: async (section) => {
    const res = await fetch(`${API_BASE}/public/school/${section}`);
    return res.json();
  },
};

// Admin CMS service (requires auth)
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

export const schoolContentService = {
  getAll: async (section) => {
    const url = section
      ? `${API_BASE}/api/school-content?section=${section}`
      : `${API_BASE}/api/school-content`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
  getStats: async () => {
    const res = await fetch(`${API_BASE}/api/school-content/stats`, { headers: headers() });
    return res.json();
  },
  create: async (data) => {
    const res = await fetch(`${API_BASE}/api/school-content`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  update: async (id, data) => {
    const res = await fetch(`${API_BASE}/api/school-content/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    return json;
  },
  delete: async (id) => {
    const res = await fetch(`${API_BASE}/api/school-content/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },
};