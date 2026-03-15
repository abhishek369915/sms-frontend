import { useState, useEffect } from "react";
import { timetableService } from "../services/day5Services";
import { classService } from "../services/apiServices";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const EMPTY = {
  className: "", section: "", grade: "", academicYear: "2025-2026",
  dayOfWeek: "MONDAY", status: "ACTIVE",
  periods: [
    { periodNumber: 1, startTime: "09:00", endTime: "09:45", subjectName: "", teacherName: "", room: "", isBreak: false },
    { periodNumber: 2, startTime: "09:45", endTime: "10:30", subjectName: "", teacherName: "", room: "", isBreak: false },
    { periodNumber: 3, startTime: "10:30", endTime: "10:45", subjectName: "", teacherName: "", room: "", isBreak: true, breakLabel: "Short Break" },
    { periodNumber: 4, startTime: "10:45", endTime: "11:30", subjectName: "", teacherName: "", room: "", isBreak: false },
    { periodNumber: 5, startTime: "11:30", endTime: "12:15", subjectName: "", teacherName: "", room: "", isBreak: false },
    { periodNumber: 6, startTime: "12:15", endTime: "13:00", subjectName: "", teacherName: "", room: "", isBreak: true, breakLabel: "Lunch Break" },
    { periodNumber: 7, startTime: "13:00", endTime: "13:45", subjectName: "", teacherName: "", room: "", isBreak: false },
    { periodNumber: 8, startTime: "13:45", endTime: "14:30", subjectName: "", teacherName: "", room: "", isBreak: false },
  ],
};

export default function Timetable() {
  const [classes, setClasses]         = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [weeklyData, setWeeklyData]   = useState({});
  const [loading, setLoading]         = useState(false);
  const [showForm, setShowForm]       = useState(false);
  const [editItem, setEditItem]       = useState(null);
  const [form, setForm]               = useState(EMPTY);
  const [toast, setToast]             = useState(null);
  const [formError, setFormError]     = useState("");
  const [saving, setSaving]           = useState(false);
  const [deleteId, setDeleteId]       = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    classService.getAll().then(setClasses).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    setLoading(true);
    timetableService.getWeekly(selectedClass)
      .then(data => {
        // data is array of timetable docs; group by day
        const map = {};
        (data || []).forEach(t => { map[t.dayOfWeek] = t; });
        setWeeklyData(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedClass]);

  const openAdd = (day) => {
    const cls = classes.find(c => c.id === selectedClass);
    setForm({
      ...EMPTY,
      dayOfWeek: day,
      className: cls?.className || "",
      section: cls?.section || "",
      grade: cls?.grade?.toString() || "",
    });
    setEditItem(null); setFormError(""); setShowForm(true);
  };

  const openEdit = (tt) => {
    setForm({ ...tt, grade: tt.grade?.toString() });
    setEditItem(tt); setFormError(""); setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0 };
      if (editItem) await timetableService.update(editItem.id, payload);
      else await timetableService.create(payload);
      showToast(editItem ? "Timetable updated!" : "Timetable created!");
      setShowForm(false);
      // refresh
      const data = await timetableService.getWeekly(selectedClass);
      const map = {};
      (data || []).forEach(t => { map[t.dayOfWeek] = t; });
      setWeeklyData(map);
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await timetableService.delete(deleteId);
      showToast("Timetable deleted");
      setDeleteId(null);
      const data = await timetableService.getWeekly(selectedClass);
      const map = {};
      (data || []).forEach(t => { map[t.dayOfWeek] = t; });
      setWeeklyData(map);
    } catch (err) { showToast(err.message, "error"); }
  };

  const updatePeriod = (i, field, value) => {
    const periods = [...form.periods];
    periods[i] = { ...periods[i], [field]: field === "isBreak" ? value === "true" : value };
    setForm(prev => ({ ...prev, periods }));
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Timetable</h1>
        </div>
      </div>

      {/* Class Selector */}
      <div style={s.controls}>
        <div style={s.controlGroup}>
          <label style={s.label}>Select Class</label>
          <select style={s.select} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Choose a class...</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.className} — Sec {c.section}</option>)}
          </select>
        </div>
      </div>

      {!selectedClass && (
        <div style={s.empty}><p style={{ fontSize: 40, color: "#1a2540", margin: "0 0 16px" }}>▣</p><p style={s.emptyTxt}>Select a class to view timetable</p></div>
      )}

      {selectedClass && (
        <div style={s.weekGrid}>
          {DAYS.map(day => {
            const tt = weeklyData[day];
            return (
              <div key={day} style={s.dayCard}>
                <div style={s.dayHeader}>
                  <span style={s.dayName}>{day}</span>
                  {tt
                    ? <div style={{ display: "flex", gap: 6 }}>
                        <button style={s.editDayBtn} onClick={() => openEdit(tt)}>Edit</button>
                        <button style={s.delDayBtn} onClick={() => setDeleteId(tt.id)}>✕</button>
                      </div>
                    : <button style={s.addDayBtn} onClick={() => openAdd(day)}>+ Add</button>
                  }
                </div>
                {tt ? (
                  <div style={s.periodsWrap}>
                    {(tt.periods || []).map((p, i) => (
                      <div key={i} style={{ ...s.period, ...(p.isBreak ? s.breakPeriod : {}) }}>
                        {p.isBreak ? (
                          <span style={s.breakLabel}>{p.breakLabel || "Break"} · {p.startTime}–{p.endTime}</span>
                        ) : (
                          <>
                            <div style={s.periodTime}>{p.startTime}–{p.endTime}</div>
                            <div style={s.periodSubject}>{p.subjectName || "—"}</div>
                            <div style={s.periodTeacher}>{p.teacherName || ""}</div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={s.emptyDay}><span style={{ color: "#1a2540", fontSize: 24 }}>+</span></div>
                )}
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
                <p style={s.modalMeta}>{form.dayOfWeek} TIMETABLE</p>
                <h2 style={s.modalTitle}>{editItem ? "Edit Timetable" : "Add Timetable"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
                <FI label="Class Name" value={form.className} onChange={e => setForm(p => ({ ...p, className: e.target.value }))} required />
                <FI label="Section" value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))} />
                <FI label="Grade" type="number" value={form.grade} onChange={e => setForm(p => ({ ...p, grade: e.target.value }))} />
              </div>

              <p style={s.sectionTitle}>Periods</p>
              <div style={{ border: "1px solid #1a2540", marginBottom: 24 }}>
                <div style={{ display: "grid", gridTemplateColumns: "40px 80px 80px 1fr 1fr 80px 80px", gap: 0, background: "#080c14", borderBottom: "1px solid #1a2540" }}>
                  {["#","Start","End","Subject","Teacher","Room","Break?"].map(h => (
                    <div key={h} style={{ padding: "8px 10px", fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" }}>{h}</div>
                  ))}
                </div>
                {form.periods.map((p, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "40px 80px 80px 1fr 1fr 80px 80px", gap: 0, borderBottom: "1px solid #0d1117", background: p.isBreak ? "rgba(200,169,110,0.04)" : "transparent" }}>
                    <div style={{ padding: "8px 10px", color: "#4a5568", fontSize: 12, display: "flex", alignItems: "center" }}>{p.periodNumber}</div>
                    <PI value={p.startTime} onChange={v => updatePeriod(i, "startTime", v)} type="time" />
                    <PI value={p.endTime}   onChange={v => updatePeriod(i, "endTime",   v)} type="time" />
                    <PI value={p.isBreak ? (p.breakLabel || "") : p.subjectName} onChange={v => updatePeriod(i, p.isBreak ? "breakLabel" : "subjectName", v)} placeholder={p.isBreak ? "Break label" : "Subject"} />
                    <PI value={p.isBreak ? "" : p.teacherName} onChange={v => updatePeriod(i, "teacherName", v)} placeholder="Teacher" disabled={p.isBreak} />
                    <PI value={p.room} onChange={v => updatePeriod(i, "room", v)} placeholder="Room" />
                    <div style={{ padding: "4px 6px", display: "flex", alignItems: "center" }}>
                      <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: p.isBreak ? "#c8a96e" : "#4a5568", fontSize: 11, padding: "6px 4px", width: "100%", fontFamily: "'Georgia', serif", outline: "none" }}
                        value={p.isBreak ? "true" : "false"} onChange={e => updatePeriod(i, "isBreak", e.target.value)}>
                        <option value="false">No</option>
                        <option value="true">Yes</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : "Save Timetable"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Timetable?</h3>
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

const PI = ({ value, onChange, type = "text", placeholder, disabled }) => (
  <div style={{ padding: "4px 6px", display: "flex", alignItems: "center" }}>
    <input style={{ background: "transparent", border: "none", borderBottom: "1px solid #1a2540", color: disabled ? "#2a3a5a" : "#e8dcc8", fontSize: 12, padding: "6px 4px", width: "100%", fontFamily: "'Georgia', serif", outline: "none" }}
      type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} />
  </div>
);

const s = {
  page: { fontFamily: "'Georgia', serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  controls: { display: "flex", gap: 16, marginBottom: 28 },
  controlGroup: { display: "flex", flexDirection: "column", gap: 8, minWidth: 280 },
  label: { fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  select: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", cursor: "pointer" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  weekGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 },
  dayCard: { background: "#0d1117", border: "1px solid #1a2540" },
  dayHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "1px solid #1a2540" },
  dayName: { fontSize: 11, color: "#c8a96e", letterSpacing: 3, textTransform: "uppercase" },
  addDayBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "5px 12px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia', serif", letterSpacing: 1 },
  editDayBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "4px 10px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delDayBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "4px 8px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia', serif" },
  periodsWrap: { padding: "8px 0" },
  period: { padding: "8px 16px", borderBottom: "1px solid #0a0a0f" },
  breakPeriod: { background: "rgba(200,169,110,0.04)", padding: "6px 16px" },
  periodTime: { fontSize: 10, color: "#4a5568", letterSpacing: 1, marginBottom: 2 },
  periodSubject: { fontSize: 13, color: "#e8dcc8" },
  periodTeacher: { fontSize: 11, color: "#6b7fa3", marginTop: 2 },
  breakLabel: { fontSize: 10, color: "#c8a96e", letterSpacing: 1, textTransform: "uppercase" },
  emptyDay: { padding: "40px 20px", display: "flex", alignItems: "center", justifyContent: "center" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 860, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  errBox: { margin: "0 32px", padding: "12px 16px", background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)", color: "#f87171", fontSize: 13 },
  form: { padding: "20px 32px 32px" },
  sectionTitle: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 12px 0" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  saveBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};