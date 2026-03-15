import { useState, useEffect, useCallback } from "react";
import { assignmentService } from "../services/day5Services";

const EMPTY = {
  title: "", description: "", className: "", grade: "", subjectName: "",
  teacherName: "", dueDate: "", totalMarks: 100, academicYear: "2025-2026",
  attachmentUrl: "", status: "ACTIVE",
};

const STATUS_COLORS = {
  ACTIVE:    { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  SUBMITTED: { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  GRADED:    { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  EXPIRED:   { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
};

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [stats, setStats]     = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [toast, setToast]     = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]   = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        assignmentService.getAll({ search, status: filterStatus }),
        assignmentService.getStats(),
      ]);
      setAssignments(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filterStatus]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setEditItem(null); setFormError(""); setShowForm(true); };
  const openEdit = (a) => {
    setForm({ ...a, grade: a.grade?.toString(), totalMarks: a.totalMarks?.toString() });
    setEditItem(a); setFormError(""); setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0, totalMarks: parseInt(form.totalMarks) || 100 };
      if (editItem) await assignmentService.update(editItem.id, payload);
      else await assignmentService.create(payload);
      showToast(editItem ? "Assignment updated!" : "Assignment created!");
      setShowForm(false); load();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await assignmentService.delete(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Assignments</h1>
        </div>
        <button style={s.addBtn} onClick={openAdd}>+ New Assignment</button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total",    value: stats.total    ?? "—", color: "#e8dcc8" },
          { label: "Active",   value: stats.active   ?? "—", color: "#34d399" },
          { label: "Graded",   value: stats.graded   ?? "—", color: "#6b7fa3" },
          { label: "Expired",  value: stats.expired  ?? "—", color: "#f87171" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filters}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>⌕</span>
          <input style={s.searchInput} placeholder="Search assignments..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>}
        </div>
        <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {["ACTIVE","SUBMITTED","GRADED","EXPIRED"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      ) : assignments.length === 0 ? (
        <div style={s.empty}><p style={s.emptyTxt}>No assignments found</p></div>
      ) : (
        <div style={s.cardGrid}>
          {assignments.map(a => {
            const sc = STATUS_COLORS[a.status] || STATUS_COLORS.ACTIVE;
            const overdue = isOverdue(a.dueDate) && a.status === "ACTIVE";
            return (
              <div key={a.id} style={{ ...s.card, ...(overdue ? { borderColor: "rgba(239,68,68,0.3)" } : {}) }}>
                <div style={s.cardTop}>
                  <span style={s.assignCode}>{a.assignmentCode}</span>
                  <span style={{ ...s.badge, background: overdue ? "rgba(239,68,68,0.1)" : sc.bg, color: overdue ? "#f87171" : sc.color, borderColor: overdue ? "rgba(239,68,68,0.3)" : sc.border }}>
                    {overdue ? "OVERDUE" : a.status}
                  </span>
                </div>
                <h3 style={s.cardTitle}>{a.title}</h3>
                <p style={s.cardSub}>{a.subjectName} · {a.className}</p>
                {a.description && <p style={s.cardDesc}>{a.description.slice(0, 100)}{a.description.length > 100 ? "..." : ""}</p>}
                <div style={s.cardMeta}>
                  <span style={s.cardMetaItem}>👤 {a.teacherName || "—"}</span>
                  <span style={s.cardMetaItem}>📅 Due: {a.dueDate || "—"}</span>
                  <span style={s.cardMetaItem}>✦ {a.totalMarks} marks</span>
                </div>
                {a.attachmentUrl && (
                  <a href={a.attachmentUrl} target="_blank" rel="noreferrer" style={s.attachLink}>↗ View Attachment</a>
                )}
                <div style={s.cardActions}>
                  <button style={s.editBtn} onClick={() => openEdit(a)}>Edit</button>
                  <button style={s.delBtn} onClick={() => setDeleteId(a.id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{editItem ? "EDITING" : "NEW ASSIGNMENT"}</p>
                <h2 style={s.modalTitle}>{editItem ? "Update Assignment" : "Create Assignment"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
                <div style={{ gridColumn: "1 / -1" }}><FI label="Title" value={form.title} onChange={fc("title")} required /></div>
                <FI label="Subject" value={form.subjectName} onChange={fc("subjectName")} />
                <FI label="Class Name" value={form.className} onChange={fc("className")} />
                <FI label="Teacher Name" value={form.teacherName} onChange={fc("teacherName")} />
                <FI label="Grade" type="number" value={form.grade} onChange={fc("grade")} />
                <FI label="Due Date" type="date" value={form.dueDate} onChange={fc("dueDate")} />
                <FI label="Total Marks" type="number" value={form.totalMarks} onChange={fc("totalMarks")} />
                <FI label="Academic Year" value={form.academicYear} onChange={fc("academicYear")} />
                <SI label="Status" value={form.status} onChange={fc("status")} opts={["ACTIVE","SUBMITTED","GRADED","EXPIRED"]} />
                <div style={{ gridColumn: "1 / -1" }}><FI label="Attachment URL (optional)" value={form.attachmentUrl} onChange={fc("attachmentUrl")} /></div>
                <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Description</label>
                  <textarea style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", minHeight: 80, resize: "vertical" }}
                    value={form.description} onChange={fc("description")} />
                </div>
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Assignment?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px" }}>This cannot be undone.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button style={s.cancelBtn} onClick={() => setDeleteId(null)}>Cancel</button>
              <button style={s.confirmDel} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const FI = ({ label, value, onChange, type = "text", required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }}
      value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const s = {
  page: { fontFamily: "'Georgia', serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  addBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  statCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 4 },
  statVal: { fontSize: 28, fontWeight: 400 },
  statLbl: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  filters: { display: "flex", gap: 12, marginBottom: 24 },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", background: "#0d1117", border: "1px solid #1a2540" },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia', serif" },
  clearBtn: { background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px", fontSize: 14 },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif", cursor: "pointer", outline: "none" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 },
  card: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px", display: "flex", flexDirection: "column", gap: 10 },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  assignCode: { fontSize: 10, color: "#c8a96e", letterSpacing: 2, fontFamily: "monospace" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  cardTitle: { color: "#e8dcc8", fontSize: 16, fontWeight: 400, margin: 0 },
  cardSub: { color: "#6b7fa3", fontSize: 12, margin: 0 },
  cardDesc: { color: "#4a5568", fontSize: 12, margin: 0, lineHeight: 1.6 },
  cardMeta: { display: "flex", flexDirection: "column", gap: 4 },
  cardMetaItem: { fontSize: 11, color: "#4a5568" },
  attachLink: { color: "#c8a96e", fontSize: 11, textDecoration: "none", letterSpacing: 1 },
  cardActions: { display: "flex", gap: 8, marginTop: 4, paddingTop: 12, borderTop: "1px solid #1a2540" },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  errBox: { margin: "0 32px", padding: "12px 16px", background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)", color: "#f87171", fontSize: 13 },
  form: { padding: "0 32px 32px" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  saveBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};