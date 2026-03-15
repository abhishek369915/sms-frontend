import { useState, useEffect, useCallback } from "react";
import { classService } from "../services/apiServices";

const EMPTY_CLASS = { className: "", section: "", grade: "", classTeacherName: "", maxStrength: 40, academicYear: "2025-2026", room: "", status: "ACTIVE" };
const EMPTY_SUBJ  = { subjectName: "", description: "", grade: "", periodsPerWeek: 5 };

export default function Classes() {
  const [classes, setClasses]   = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("classes"); // "classes" | "subjects"
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteType, setDeleteType] = useState("");
  const [form, setForm]         = useState(EMPTY_CLASS);
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cls, subj, st] = await Promise.all([
        classService.getAll(),
        classService.getAllSubjects(),
        classService.getStats(),
      ]);
      setClasses(cls); setSubjects(subj); setStats(st);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm(tab === "classes" ? EMPTY_CLASS : EMPTY_SUBJ);
    setEditItem(null); setFormError(""); setShowForm(true);
  };
  const openEdit = (item) => {
    setForm({ ...item, grade: item.grade?.toString(), maxStrength: item.maxStrength?.toString(), periodsPerWeek: item.periodsPerWeek?.toString() });
    setEditItem(item); setFormError(""); setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0 };
      if (tab === "classes") {
        payload.maxStrength = parseInt(form.maxStrength) || 40;
        if (editItem) await classService.update(editItem.id, payload);
        else await classService.create(payload);
      } else {
        payload.periodsPerWeek = parseInt(form.periodsPerWeek) || 5;
        if (editItem) showToast("Subject update not shown - use API");
        else await classService.createSubject(payload);
      }
      showToast(editItem ? "Updated!" : "Created!");
      setShowForm(false); load();
    } catch (e) { setFormError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      if (deleteType === "class") await classService.delete(deleteId);
      else await classService.deleteSubject(deleteId);
      showToast("Deleted successfully");
      setDeleteId(null); load();
    } catch (e) { showToast(e.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const isClass = tab === "classes";

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Classes & Subjects</h1>
        </div>
        <button style={s.addBtn} onClick={openAdd}>+ Add {isClass ? "Class" : "Subject"}</button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total Classes", value: stats.total ?? "—", color: "#e8dcc8" },
          { label: "Active",        value: stats.active ?? "—", color: "#34d399" },
          { label: "Inactive",      value: stats.inactive ?? "—", color: "#6b7fa3" },
          { label: "Subjects",      value: subjects.length, color: "#c8a96e" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {["classes", "subjects"].map(t => (
          <button key={t} style={{ ...s.tabBtn, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>
            {t === "classes" ? "▣ Classes" : "◎ Subjects"}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        {loading ? (
          <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
        ) : isClass ? (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["Class Code","Class","Grade","Section","Teacher","Room","Strength","Status","Actions"].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.map((c, i) => (
                <tr key={c.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                  <td style={s.td}><span style={s.idBadge}>{c.classCode}</span></td>
                  <td style={s.td}><span style={s.boldTxt}>{c.className}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>Grade {c.grade}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>Sec {c.section || "—"}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>{c.classTeacherName || "—"}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>{c.room || "—"}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>{c.maxStrength}</span></td>
                  <td style={s.td}>
                    <span style={{ ...s.badge, ...(c.status === "ACTIVE" ? s.badgeGreen : s.badgeGrey) }}>{c.status}</span>
                  </td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <button style={s.editBtn} onClick={() => openEdit(c)}>Edit</button>
                      <button style={s.delBtn} onClick={() => { setDeleteId(c.id); setDeleteType("class"); }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["Code","Subject","Grade","Teacher","Periods/Week","Status","Actions"].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subjects.map((sub, i) => (
                <tr key={sub.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                  <td style={s.td}><span style={s.idBadge}>{sub.subjectCode}</span></td>
                  <td style={s.td}><span style={s.boldTxt}>{sub.subjectName}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>Grade {sub.grade}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>{sub.teacherName || "—"}</span></td>
                  <td style={s.td}><span style={s.greyTxt}>{sub.periodsPerWeek}/week</span></td>
                  <td style={s.td}>
                    <span style={{ ...s.badge, ...(sub.status === "ACTIVE" ? s.badgeGreen : s.badgeGrey) }}>{sub.status}</span>
                  </td>
                  <td style={s.td}>
                    <button style={s.delBtn} onClick={() => { setDeleteId(sub.id); setDeleteType("subject"); }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={s.footer}>
        <span style={s.footerTxt}>Showing {isClass ? classes.length : subjects.length} {isClass ? "classes" : "subjects"}</span>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{editItem ? "EDITING" : isClass ? "NEW CLASS" : "NEW SUBJECT"}</p>
                <h2 style={s.modalTitle}>{editItem ? `Update ${isClass ? "Class" : "Subject"}` : `Add ${isClass ? "Class" : "Subject"}`}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              {isClass ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 24 }}>
                  <FI label="Class Name" value={form.className} onChange={fc("className")} required />
                  <FI label="Section" value={form.section} onChange={fc("section")} />
                  <FI label="Grade" type="number" value={form.grade} onChange={fc("grade")} required min="1" max="12" />
                  <FI label="Max Strength" type="number" value={form.maxStrength} onChange={fc("maxStrength")} />
                  <FI label="Class Teacher Name" value={form.classTeacherName} onChange={fc("classTeacherName")} />
                  <FI label="Room" value={form.room} onChange={fc("room")} />
                  <FI label="Academic Year" value={form.academicYear} onChange={fc("academicYear")} />
                  <SI label="Status" value={form.status} onChange={fc("status")} opts={["ACTIVE","INACTIVE"]} />
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 24 }}>
                  <FI label="Subject Name" value={form.subjectName} onChange={fc("subjectName")} required />
                  <FI label="Grade" type="number" value={form.grade} onChange={fc("grade")} required min="1" max="12" />
                  <FI label="Periods Per Week" type="number" value={form.periodsPerWeek} onChange={fc("periodsPerWeek")} />
                  <FI label="Description" value={form.description} onChange={fc("description")} />
                </div>
              )}
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px 0" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px 0" }}>Delete {deleteType === "class" ? "Class" : "Subject"}?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px 0" }}>This cannot be undone.</p>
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

const FI = ({ label, value, onChange, type = "text", required, min, max }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} min={min} max={max} />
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
  tabs: { display: "flex", gap: 0, marginBottom: 0, borderBottom: "1px solid #1a2540" },
  tabBtn: { background: "transparent", border: "none", borderBottom: "2px solid transparent", color: "#4a5568", padding: "12px 24px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", marginBottom: -1 },
  tabActive: { color: "#c8a96e", borderBottomColor: "#c8a96e" },
  tableWrap: { border: "1px solid #1a2540", borderTop: "none", overflowX: "auto" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "14px 16px", verticalAlign: "middle" },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  boldTxt: { color: "#e8dcc8", fontSize: 14 },
  greyTxt: { color: "#6b7fa3", fontSize: 13 },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  badgeGreen: { background: "rgba(16,185,129,0.1)", color: "#34d399", borderColor: "rgba(16,185,129,0.3)" },
  badgeGrey: { background: "rgba(107,127,163,0.1)", color: "#6b7fa3", borderColor: "rgba(107,127,163,0.3)" },
  actions: { display: "flex", gap: 8 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  footer: { padding: "12px 16px", borderTop: "1px solid #1a2540", background: "#080c14" },
  footerTxt: { color: "#4a5568", fontSize: 11, letterSpacing: 1 },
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