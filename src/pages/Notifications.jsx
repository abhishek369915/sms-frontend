import { useState, useEffect, useCallback } from "react";
import { notificationService } from "../services/day5Services";

const EMPTY = { title: "", message: "", type: "ANNOUNCEMENT", priority: "MEDIUM", targetAudience: "ALL", targetClass: "", isActive: true };

const TYPE_ICONS = { ANNOUNCEMENT: "📢", EXAM: "✦", FEE: "₹", HOLIDAY: "🌟", EVENT: "◈", ALERT: "⚠" };
const PRIORITY_COLORS = {
  LOW:    { color: "#6b7fa3", bg: "rgba(107,127,163,0.1)", border: "rgba(107,127,163,0.3)" },
  MEDIUM: { color: "#c8a96e", bg: "rgba(200,169,110,0.1)", border: "rgba(200,169,110,0.3)" },
  HIGH:   { color: "#f97316", bg: "rgba(249,115,22,0.1)",  border: "rgba(249,115,22,0.3)"  },
  URGENT: { color: "#f87171", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   },
};

export default function Notifications() {
  const [notifs, setNotifs]   = useState([]);
  const [stats, setStats]     = useState({});
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType]       = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [activeOnly, setActiveOnly]       = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [n, st] = await Promise.all([
        notificationService.getAll({ type: filterType, priority: filterPriority, activeOnly }),
        notificationService.getStats(),
      ]);
      setNotifs(n); setStats(st);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  }, [filterType, filterPriority, activeOnly]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(EMPTY); setEditItem(null); setFormError(""); setShowForm(true); };
  const openEdit = (n) => { setForm({ ...n }); setEditItem(n); setFormError(""); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      if (editItem) await notificationService.update(editItem.id, form);
      else await notificationService.create(form);
      showToast(editItem ? "Updated!" : "Notification sent!"); setShowForm(false); load();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await notificationService.delete(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const handleDeactivate = async (id) => {
    try { await notificationService.deactivate(id); showToast("Deactivated"); load(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}
      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Notifications</h1></div>
        <button style={s.addBtn} onClick={openAdd}>+ New Notification</button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[{ label: "Total", value: stats.total ?? "—", color: "#e8dcc8" }, { label: "Active", value: stats.active ?? "—", color: "#34d399" }, { label: "Announcements", value: stats.announcements ?? "—", color: "#c8a96e" }, { label: "Alerts", value: stats.alerts ?? "—", color: "#f87171" }].map(st => (
          <div key={st.label} style={s.statCard}><span style={{ fontSize: 28, color: st.color }}>{st.value}</span><span style={s.statLbl}>{st.label}</span></div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filters}>
        <select style={s.filter} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {["ANNOUNCEMENT","EXAM","FEE","HOLIDAY","EVENT","ALERT"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select style={s.filter} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priority</option>
          {["LOW","MEDIUM","HIGH","URGENT"].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <label style={s.toggle}>
          <input type="checkbox" checked={activeOnly} onChange={e => setActiveOnly(e.target.checked)} style={{ marginRight: 8 }} />
          <span style={{ color: "#6b7fa3", fontSize: 12, letterSpacing: 1 }}>Active Only</span>
        </label>
      </div>

      {/* Notification Cards */}
      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      : notifs.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No notifications found</p></div>
      : (
        <div style={s.cards}>
          {notifs.map(n => {
            const pc = PRIORITY_COLORS[n.priority] || PRIORITY_COLORS.MEDIUM;
            return (
              <div key={n.id} style={{ ...s.card, opacity: n.active ? 1 : 0.5 }}>
                <div style={s.cardTop}>
                  <div style={s.cardLeft}>
                    <span style={s.typeIcon}>{TYPE_ICONS[n.type] || "📋"}</span>
                    <div>
                      <p style={s.cardTitle}>{n.title}</p>
                      <p style={s.cardMeta}>{n.type} · {n.targetAudience} · {new Date(n.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                  </div>
                  <div style={s.cardRight}>
                    <span style={{ ...s.badge, background: pc.bg, color: pc.color, borderColor: pc.border }}>{n.priority}</span>
                    {!n.active && <span style={{ ...s.badge, background: "rgba(107,127,163,0.1)", color: "#4a5568", borderColor: "#1a2540" }}>INACTIVE</span>}
                  </div>
                </div>
                <p style={s.cardMessage}>{n.message}</p>
                <div style={s.cardActions}>
                  <button style={s.editBtn} onClick={() => openEdit(n)}>Edit</button>
                  {n.active && <button style={s.deactivateBtn} onClick={() => handleDeactivate(n.id)}>Deactivate</button>}
                  <button style={s.delBtn} onClick={() => setDeleteId(n.id)}>Delete</button>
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
              <div><p style={s.modalMeta}>{editItem ? "EDITING" : "NEW NOTIFICATION"}</p><h2 style={s.modalTitle}>{editItem ? "Update" : "Send Notification"}</h2></div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <FI label="Title" value={form.title} onChange={fc("title")} required />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <SI label="Type" value={form.type} onChange={fc("type")} opts={["ANNOUNCEMENT","EXAM","FEE","HOLIDAY","EVENT","ALERT"]} />
                  <SI label="Priority" value={form.priority} onChange={fc("priority")} opts={["LOW","MEDIUM","HIGH","URGENT"]} />
                  <SI label="Target Audience" value={form.targetAudience} onChange={fc("targetAudience")} opts={["ALL","STUDENTS","TEACHERS","PARENTS","CLASS"]} />
                  {form.targetAudience === "CLASS" && <FI label="Target Class" value={form.targetClass} onChange={fc("targetClass")} />}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Message</label>
                  <textarea style={{ ...s.input, height: 100, resize: "vertical" }} value={form.message} onChange={fc("message")} required />
                </div>
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Sending..." : editItem ? "Update" : "Send"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Notification?</h3>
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

const FI = ({ label, value, onChange, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }} value={value} onChange={onChange} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }} value={value} onChange={onChange}>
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
  statLbl: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  filters: { display: "flex", gap: 12, marginBottom: 24, alignItems: "center" },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif", cursor: "pointer", outline: "none" },
  toggle: { display: "flex", alignItems: "center", cursor: "pointer" },
  cards: { display: "flex", flexDirection: "column", gap: 12 },
  card: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 },
  cardLeft: { display: "flex", alignItems: "center", gap: 14 },
  typeIcon: { fontSize: 24, flexShrink: 0 },
  cardTitle: { color: "#e8dcc8", fontSize: 16, fontWeight: 400, margin: "0 0 4px 0" },
  cardMeta: { color: "#4a5568", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", margin: 0 },
  cardRight: { display: "flex", gap: 8, alignItems: "center", flexShrink: 0 },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  cardMessage: { color: "#6b7fa3", fontSize: 14, lineHeight: 1.6, margin: "0 0 16px 0", paddingLeft: 38 },
  cardActions: { display: "flex", gap: 8, paddingLeft: 38 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  deactivateBtn: { background: "transparent", border: "1px solid rgba(107,127,163,0.3)", color: "#6b7fa3", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  errBox: { margin: "0 32px", padding: "12px 16px", background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)", color: "#f87171", fontSize: 13 },
  form: { padding: "24px 32px 32px" },
  input: { background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  saveBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};