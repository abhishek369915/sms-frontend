import { useState, useEffect, useCallback } from "react";
import { homeworkService } from "../services/phase2Services";

const EMPTY = {
  title: "", description: "", subjectName: "", className: "", section: "",
  grade: "", teacherName: "", dueDate: "", dueTime: "09:00 AM",
  academicYear: "2025-2026", priority: "MEDIUM", type: "WRITTEN",
  attachmentUrl: "", status: "ACTIVE",
};

const PRIORITY_COLORS = {
  HIGH:   { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
  MEDIUM: { bg: "rgba(251,191,36,0.1)",  color: "#fbbf24", border: "rgba(251,191,36,0.3)"  },
  LOW:    { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
};

const TYPE_ICONS = { WRITTEN: "✏", READING: "📖", PRACTICAL: "🔬", PROJECT: "🏗", REVISION: "🔁" };

export default function Homework() {
  const [homework, setHomework] = useState([]);
  const [stats,    setStats]    = useState({});
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [toast,    setToast]    = useState(null);
  const [saving,   setSaving]   = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        homeworkService.getAll({ search, status: filter }),
        homeworkService.getStats(),
      ]);
      setHomework(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filter]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setEditItem(null); setShowForm(true); };
  const openEdit = (hw) => { setForm({ ...hw, grade: hw.grade?.toString() }); setEditItem(hw); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0 };
      if (editItem) await homeworkService.update(editItem.id, payload);
      else await homeworkService.create(payload);
      showToast(editItem ? "Updated!" : "Homework created!");
      setShowForm(false); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await homeworkService.delete(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Homework</h1></div>
        <button style={s.addBtn} onClick={openAdd}>+ Assign Homework</button>
      </div>

      <div style={s.statsRow}>
        {[
          { label: "Total",     value: stats.total     ?? "—", color: "#e8dcc8" },
          { label: "Active",    value: stats.active    ?? "—", color: "#34d399" },
          { label: "Completed", value: stats.completed ?? "—", color: "#6b7fa3" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      <div style={s.filters}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>⌕</span>
          <input style={s.searchInput} placeholder="Search homework..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={{ background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px" }} onClick={() => setSearch("")}>✕</button>}
        </div>
        <select style={s.filter} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {["ACTIVE","COMPLETED","CANCELLED"].map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      : homework.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No homework found</p></div>
      : (
        <div style={s.grid}>
          {homework.map(hw => {
            const pc = PRIORITY_COLORS[hw.priority] || PRIORITY_COLORS.MEDIUM;
            const overdue = isOverdue(hw.dueDate) && hw.status === "ACTIVE";
            const submCount = hw.submissions?.length || 0;
            return (
              <div key={hw.id} style={{ ...s.card, ...(overdue ? { borderColor: "rgba(239,68,68,0.4)" } : {}) }}>
                <div style={s.cardTop}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 16 }}>{TYPE_ICONS[hw.type] || "✏"}</span>
                    <span style={{ fontSize: 10, color: "#4a5568", letterSpacing: 1, textTransform: "uppercase" }}>{hw.type}</span>
                  </div>
                  <span style={{ ...s.badge, background: overdue ? "rgba(239,68,68,0.1)" : pc.bg, color: overdue ? "#f87171" : pc.color, borderColor: overdue ? "rgba(239,68,68,0.3)" : pc.border }}>
                    {overdue ? "OVERDUE" : hw.priority}
                  </span>
                </div>
                <h3 style={s.cardTitle}>{hw.title}</h3>
                <p style={s.cardSub}>{hw.subjectName} · {hw.className} {hw.section}</p>
                {hw.description && <p style={s.cardDesc}>{hw.description.slice(0,90)}{hw.description.length > 90 ? "..." : ""}</p>}
                <div style={s.cardMeta}>
                  <span style={s.metaItem}>👤 {hw.teacherName}</span>
                  <span style={s.metaItem}>📅 Due: {hw.dueDate} {hw.dueTime}</span>
                  <span style={s.metaItem}>✓ {submCount} submissions</span>
                </div>
                {hw.attachmentUrl && <a href={hw.attachmentUrl} target="_blank" rel="noreferrer" style={s.attachLink}>↗ Attachment</a>}
                <div style={s.cardActions}>
                  <button style={s.viewBtn} onClick={() => setViewItem(hw)}>View Submissions</button>
                  <button style={s.editBtn} onClick={() => openEdit(hw)}>Edit</button>
                  <button style={s.delBtn}  onClick={() => setDeleteId(hw.id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Submissions Modal */}
      {viewItem && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setViewItem(null)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>SUBMISSIONS</p><h2 style={s.modalTitle}>{viewItem.title}</h2></div>
              <button style={s.closeBtn} onClick={() => setViewItem(null)}>✕</button>
            </div>
            <div style={{ padding: "20px 32px 32px" }}>
              {!viewItem.submissions?.length ? (
                <p style={{ color: "#4a5568", fontSize: 13 }}>No submissions yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {viewItem.submissions.map((sub, i) => (
                    <div key={i} style={{ background: "#080c14", border: "1px solid #1a2540", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <p style={{ color: "#e8dcc8", fontSize: 13, margin: "0 0 4px" }}>{sub.studentName}</p>
                        <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>Submitted: {sub.submittedDate}</p>
                      </div>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        {sub.marksAwarded > 0 && <span style={{ color: "#c8a96e", fontSize: 13 }}>✦ {sub.marksAwarded}</span>}
                        <span style={{ fontSize: 10, padding: "3px 10px", border: "1px solid", background: sub.status === "GRADED" ? "rgba(200,169,110,0.1)" : sub.status === "LATE" ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", color: sub.status === "GRADED" ? "#c8a96e" : sub.status === "LATE" ? "#f87171" : "#34d399", borderColor: sub.status === "GRADED" ? "rgba(200,169,110,0.3)" : sub.status === "LATE" ? "rgba(239,68,68,0.3)" : "rgba(16,185,129,0.3)" }}>
                          {sub.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>{editItem ? "EDIT" : "NEW"} HOMEWORK</p><h2 style={s.modalTitle}>{editItem ? "Edit Homework" : "Assign Homework"}</h2></div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ padding: "20px 32px 32px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ gridColumn: "1/-1" }}><FI label="Title" value={form.title} onChange={fc("title")} required /></div>
                <FI label="Subject"    value={form.subjectName} onChange={fc("subjectName")} required />
                <FI label="Class Name" value={form.className}   onChange={fc("className")} required />
                <FI label="Section"    value={form.section}     onChange={fc("section")} />
                <FI label="Grade"      type="number" value={form.grade} onChange={fc("grade")} />
                <FI label="Teacher Name" value={form.teacherName} onChange={fc("teacherName")} />
                <FI label="Academic Year" value={form.academicYear} onChange={fc("academicYear")} />
                <FI label="Due Date"   type="date" value={form.dueDate} onChange={fc("dueDate")} required />
                <FI label="Due Time"   value={form.dueTime} onChange={fc("dueTime")} placeholder="09:00 AM" />
                <SI label="Priority"  value={form.priority} onChange={fc("priority")} opts={["LOW","MEDIUM","HIGH"]} />
                <SI label="Type"      value={form.type}     onChange={fc("type")}     opts={["WRITTEN","READING","PRACTICAL","PROJECT","REVISION"]} />
                <SI label="Status"    value={form.status}   onChange={fc("status")}   opts={["ACTIVE","COMPLETED","CANCELLED"]} />
                <div style={{ gridColumn: "1/-1" }}><FI label="Attachment URL" value={form.attachmentUrl} onChange={fc("attachmentUrl")} /></div>
                <div style={{ gridColumn: "1/-1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Description</label>
                  <textarea style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", minHeight: 80, resize: "vertical" }}
                    value={form.description} onChange={fc("description")} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" }}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update" : "Assign"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 28px" }}>Delete Homework?</h3>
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

const FI = ({ label, value, onChange, type = "text", placeholder, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
      value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const s = {
  page: { fontFamily: "'Georgia',serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  addBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  statsRow: { display: "flex", gap: 16, marginBottom: 24 },
  statCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", flex: 1, display: "flex", flexDirection: "column", gap: 4 },
  statVal: { fontSize: 28 },
  statLbl: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  filters: { display: "flex", gap: 12, marginBottom: 24 },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", background: "#0d1117", border: "1px solid #1a2540" },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia',serif" },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia',serif", cursor: "pointer", outline: "none" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 },
  card: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px", display: "flex", flexDirection: "column", gap: 10 },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  cardTitle: { color: "#e8dcc8", fontSize: 16, fontWeight: 400, margin: 0 },
  cardSub: { color: "#6b7fa3", fontSize: 12, margin: 0 },
  cardDesc: { color: "#4a5568", fontSize: 12, margin: 0, lineHeight: 1.6 },
  cardMeta: { display: "flex", flexDirection: "column", gap: 4 },
  metaItem: { fontSize: 11, color: "#4a5568" },
  attachLink: { color: "#c8a96e", fontSize: 11, textDecoration: "none" },
  cardActions: { display: "flex", gap: 8, marginTop: 4, paddingTop: 12, borderTop: "1px solid #1a2540" },
  viewBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "6px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia',serif", flex: 1 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "6px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia',serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia',serif" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 720, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  saveBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
};