import { useState, useEffect, useCallback } from "react";
import { studentService } from "../services/apiServices";
import StudentForm from "../components/StudentForm";

const STATUS_COLORS = {
  ACTIVE:    { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  INACTIVE:  { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  GRADUATED: { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  SUSPENDED: { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
};

export default function Students() {
  const [students, setStudents]     = useState([]);
  const [stats, setStats]           = useState({});
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [filterGrade, setFilterGrade] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showForm, setShowForm]     = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [deleteId, setDeleteId]     = useState(null);
  const [toast, setToast]           = useState(null);
  const [sortField, setSortField]   = useState("firstName");
  const [sortDir, setSortDir]       = useState("asc");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterGrade) params.grade = filterGrade;
      if (filterStatus) params.status = filterStatus;
      const [data, statsData] = await Promise.all([
        studentService.getAll(params),
        studentService.getStats(),
      ]);
      setStudents(data);
      setStats(statsData);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [search, filterGrade, filterStatus]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 300);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const handleSave = async (formData) => {
    if (editStudent) {
      await studentService.update(editStudent.id, formData);
      showToast("Student updated successfully");
    } else {
      await studentService.create(formData);
      showToast("Student enrolled successfully");
    }
    setShowForm(false);
    setEditStudent(null);
    loadStudents();
  };

  const handleDelete = async () => {
    try {
      await studentService.delete(deleteId);
      showToast("Student deleted");
      setDeleteId(null);
      loadStudents();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSort = (field) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  const sorted = [...students].sort((a, b) => {
    const av = (a[sortField] || "").toString().toLowerCase();
    const bv = (b[sortField] || "").toString().toLowerCase();
    return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const SortIcon = ({ field }) => (
    <span style={{ color: sortField === field ? "#c8a96e" : "#2a3a5a", marginLeft: 4 }}>
      {sortField === field ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  return (
    <div style={s.page}>
      {/* Toast */}
      {toast && (
        <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>
          {toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={s.pageHeader}>
        <div>
          <p style={s.pageMeta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.pageTitle}>Students</h1>
        </div>
        <button style={s.addBtn} onClick={() => { setEditStudent(null); setShowForm(true); }}>
          + Enroll Student
        </button>
      </div>

      {/* Stats Bar */}
      <div style={s.statsRow}>
        {[
          { label: "Total", value: stats.total ?? "—", color: "#e8dcc8" },
          { label: "Active", value: stats.active ?? "—", color: "#34d399" },
          { label: "Inactive", value: stats.inactive ?? "—", color: "#6b7fa3" },
          { label: "Graduated", value: stats.graduated ?? "—", color: "#c8a96e" },
        ].map((stat) => (
          <div key={stat.label} style={s.statCard}>
            <span style={{ ...s.statValue, color: stat.color }}>{stat.value}</span>
            <span style={s.statLabel}>{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filtersRow}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>⌕</span>
          <input
            style={s.searchInput}
            placeholder="Search by name, ID, email, class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>
          )}
        </div>
        <select style={s.filter} value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)}>
          <option value="">All Grades</option>
          {[...Array(12)].map((_, i) => (
            <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
          ))}
        </select>
        <select style={s.filter} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {["ACTIVE", "INACTIVE", "GRADUATED", "SUSPENDED"].map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
        {(search || filterGrade || filterStatus) && (
          <button style={s.resetBtn} onClick={() => { setSearch(""); setFilterGrade(""); setFilterStatus(""); }}>
            Reset Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        {loading ? (
          <div style={s.emptyState}>
            <p style={s.emptyText}>◌ Loading students...</p>
          </div>
        ) : sorted.length === 0 ? (
          <div style={s.emptyState}>
            <p style={s.emptyIcon}>◈</p>
            <p style={s.emptyText}>No students found</p>
            <p style={s.emptyHint}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.theadRow}>
                {[
                  { label: "Student ID", field: "studentId" },
                  { label: "Name", field: "firstName" },
                  { label: "Class / Grade", field: "className" },
                  { label: "Email", field: "email" },
                  { label: "Phone", field: "phone" },
                  { label: "Status", field: "status" },
                  { label: "Actions", field: null },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    style={{ ...s.th, cursor: field ? "pointer" : "default" }}
                    onClick={() => field && handleSort(field)}
                  >
                    {label}{field && <SortIcon field={field} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((student, i) => {
                const sc = STATUS_COLORS[student.status] || STATUS_COLORS.INACTIVE;
                return (
                  <tr key={student.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                    <td style={s.td}>
                      <span style={s.studentIdBadge}>{student.studentId}</span>
                    </td>
                    <td style={s.td}>
                      <div style={s.nameCell}>
                        <div style={s.avatar}>
                          {student.firstName?.[0]}{student.lastName?.[0]}
                        </div>
                        <div>
                          <p style={s.namePrimary}>{student.firstName} {student.lastName}</p>
                          <p style={s.nameSecondary}>{student.gender}</p>
                        </div>
                      </div>
                    </td>
                    <td style={s.td}>
                      <p style={s.classText}>{student.className}</p>
                      <p style={s.gradeText}>Grade {student.grade} · Sec {student.section || "—"}</p>
                    </td>
                    <td style={s.td}>
                      <span style={s.emailText}>{student.email}</span>
                    </td>
                    <td style={s.td}>
                      <span style={s.phoneText}>{student.phone || "—"}</span>
                    </td>
                    <td style={s.td}>
                      <span style={{
                        ...s.statusBadge,
                        background: sc.bg, color: sc.color, borderColor: sc.border,
                      }}>
                        {student.status}
                      </span>
                    </td>
                    <td style={s.td}>
                      <div style={s.actions}>
                        <button style={s.editBtn} onClick={() => { setEditStudent(student); setShowForm(true); }}>
                          Edit
                        </button>
                        <button style={s.deleteBtn} onClick={() => setDeleteId(student.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={s.tableFooter}>
        <span style={s.footerText}>
          Showing {sorted.length} of {students.length} students
        </span>
      </div>

      {/* Student Form Modal */}
      {showForm && (
        <StudentForm
          student={editStudent}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditStudent(null); }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirmBox}>
            <p style={s.confirmIcon}>⚠</p>
            <h3 style={s.confirmTitle}>Delete Student?</h3>
            <p style={s.confirmText}>This action cannot be undone.</p>
            <div style={s.confirmActions}>
              <button style={s.cancelBtn} onClick={() => setDeleteId(null)}>Cancel</button>
              <button style={s.confirmDeleteBtn} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { fontFamily: "'Georgia', serif", color: "#e8dcc8", minHeight: "100vh" },
  toast: {
    position: "fixed", top: 20, right: 20, zIndex: 2000,
    padding: "14px 20px", color: "#fff", fontSize: 13, letterSpacing: 0.5,
    borderRadius: 2, boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
  },
  pageHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-end",
    marginBottom: 28,
  },
  pageMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  pageTitle: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  addBtn: {
    background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none",
    color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700,
    letterSpacing: 2, textTransform: "uppercase", cursor: "pointer",
    fontFamily: "'Georgia', serif",
  },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  statCard: {
    background: "#0d1117", border: "1px solid #1a2540",
    padding: "20px 24px", display: "flex", flexDirection: "column", gap: 4,
  },
  statValue: { fontSize: 28, fontWeight: 400 },
  statLabel: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  filtersRow: { display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" },
  searchWrap: {
    flex: 1, minWidth: 240, display: "flex", alignItems: "center",
    background: "#0d1117", border: "1px solid #1a2540",
  },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia', serif",
  },
  clearBtn: {
    background: "none", border: "none", color: "#4a5568",
    cursor: "pointer", padding: "0 14px", fontSize: 14,
  },
  filter: {
    background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8",
    padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif",
    cursor: "pointer", outline: "none",
  },
  resetBtn: {
    background: "transparent", border: "1px solid #1a2540", color: "#c8a96e",
    padding: "10px 16px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
    cursor: "pointer", fontFamily: "'Georgia', serif",
  },
  tableWrap: { border: "1px solid #1a2540", overflowX: "auto" },
  emptyState: { padding: "60px 20px", textAlign: "center" },
  emptyIcon: { fontSize: 32, color: "#1a2540", marginBottom: 12 },
  emptyText: { color: "#4a5568", fontSize: 16, marginBottom: 8 },
  emptyHint: { color: "#2a3a5a", fontSize: 13 },
  table: { width: "100%", borderCollapse: "collapse" },
  theadRow: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: {
    padding: "14px 16px", textAlign: "left", fontSize: 10,
    color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase",
    userSelect: "none", whiteSpace: "nowrap",
  },
  tr: { borderBottom: "1px solid #111827", transition: "background 0.15s" },
  td: { padding: "14px 16px", verticalAlign: "middle" },
  studentIdBadge: {
    fontSize: 11, color: "#c8a96e", letterSpacing: 1,
    fontFamily: "monospace",
  },
  nameCell: { display: "flex", alignItems: "center", gap: 12 },
  avatar: {
    width: 34, height: 34, background: "linear-gradient(135deg, #1a2540, #0d1929)",
    border: "1px solid #1a2540", display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: 11, color: "#c8a96e",
    fontWeight: 700, flexShrink: 0, letterSpacing: 1,
  },
  namePrimary: { color: "#e8dcc8", fontSize: 14, margin: "0 0 2px 0" },
  nameSecondary: { color: "#4a5568", fontSize: 11, margin: 0, textTransform: "uppercase", letterSpacing: 1 },
  classText: { color: "#e8dcc8", fontSize: 13, margin: "0 0 2px 0" },
  gradeText: { color: "#4a5568", fontSize: 11, margin: 0 },
  emailText: { color: "#6b7fa3", fontSize: 12 },
  phoneText: { color: "#6b7fa3", fontSize: 12 },
  statusBadge: {
    display: "inline-block", padding: "3px 10px",
    fontSize: 10, letterSpacing: 1, textTransform: "uppercase",
    border: "1px solid",
  },
  actions: { display: "flex", gap: 8 },
  editBtn: {
    background: "transparent", border: "1px solid #1a2540", color: "#c8a96e",
    padding: "6px 14px", fontSize: 11, letterSpacing: 1, cursor: "pointer",
    fontFamily: "'Georgia', serif",
  },
  deleteBtn: {
    background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171",
    padding: "6px 14px", fontSize: 11, letterSpacing: 1, cursor: "pointer",
    fontFamily: "'Georgia', serif",
  },
  tableFooter: {
    padding: "12px 16px", borderTop: "1px solid #1a2540",
    background: "#080c14",
  },
  footerText: { color: "#4a5568", fontSize: 11, letterSpacing: 1 },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
  },
  confirmBox: {
    background: "#0d1117", border: "1px solid #1a2540",
    padding: "40px", textAlign: "center", maxWidth: 360, width: "100%",
  },
  confirmIcon: { fontSize: 32, color: "#f87171", margin: "0 0 16px 0" },
  confirmTitle: { color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px 0" },
  confirmText: { color: "#4a5568", fontSize: 13, margin: "0 0 28px 0" },
  confirmActions: { display: "flex", gap: 12, justifyContent: "center" },
  cancelBtn: {
    background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3",
    padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
    cursor: "pointer", fontFamily: "'Georgia', serif",
  },
  confirmDeleteBtn: {
    background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)",
    color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2,
    textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif",
  },
};