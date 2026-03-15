const API_BASE = "http://localhost:8090/api";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

export const analyticsService = {
  getSummary: async () => {
    const res = await fetch(`${API_BASE}/analytics/summary`, { headers: headers() });
    return res.json();
  },
  getAttendance: async (period = "weekly") => {
    const res = await fetch(`${API_BASE}/analytics/attendance?period=${period}`, { headers: headers() });
    return res.json();
  },
  getFees: async () => {
    const res = await fetch(`${API_BASE}/analytics/fees`, { headers: headers() });
    return res.json();
  },
  getExams: async () => {
    const res = await fetch(`${API_BASE}/analytics/exams`, { headers: headers() });
    return res.json();
  },
  getStudents: async () => {
    const res = await fetch(`${API_BASE}/analytics/students`, { headers: headers() });
    return res.json();
  },
  getLibrary: async () => {
    const res = await fetch(`${API_BASE}/analytics/library`, { headers: headers() });
    return res.json();
  },
  getQuizzes: async () => {
    const res = await fetch(`${API_BASE}/analytics/quizzes`, { headers: headers() });
    return res.json();
  },
};