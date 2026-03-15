import { useState, useEffect, useCallback } from "react";
import { teacherService } from "../services/apiServices";

const EMPTY = {
  firstName: "", lastName: "", email: "", phone: "", dateOfBirth: "",
  gender: "", address: "", qualification: "", specialization: "",
  subjects: "", assignedClass: "", designation: "", joiningDate: "",
  experienceYears: "", bloodGroup: "", status: "ACTIVE",
};

const STATUS_COLORS = {
  ACTIVE:   { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  INACTIVE: { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  ON_LEAVE: { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
};

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        teacherService.getAll({ search, status: filterStatus }),
        teacherService.getStats(),
      ]);
      setTeachers(data);
      setStats(st);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  }, [search, filterStatus]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const openAdd = () => { setForm(EMPTY); setEditItem(null); setFormError(""); setShowForm(true); };
  const openEdit = (t) => {
    setForm({ ...t, subjects: Array.isArray(t.subjects) ? t.subjects.join(", ") : "", experienceYears: t.experienceYears?.toString() || "" });
    setEditItem(t);
    setFormError("");
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setFormError("");
    try {
      const payload = {
        ...form,
        subjects: form.subjects ? form.subjects.split(",").map(s => s.trim()) : [],
        experienceYears: parseInt(form.experienceYears) || 0,
      };
      if (editItem) await teacherService.update(editItem.id, payload);
      else await teacherService.create(payload);
      showToast(editItem ? "Teacher updated!" : "Teacher added!");
      setShowForm(false);
      load();
    } catch (e) { setFormError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await teacherService.delete(deleteId);
      showToast("Teacher deleted");
      setDeleteId(null);
      load();
    } catch (e) { showToast(e.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Teachers</h1>
        </div>
        <button style={s.addBtn} onClick={openAdd}>+ Add Teacher</button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total",    value: stats.total    ?? "—", color: "#e8dcc8" },
          { label: "Active",   value: stats.active   ?? "—", color: "#34d399" },
          { label: "Inactive", value: stats.inactive ?? "—", color: "#6b7fa3" },
          { label: "On Leave", value: stats.onLeave  ?? "—", color: "#c8a96e" },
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
          <input style={s.searchInput} placeholder="Search by name, email, specialization..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>}
        </div>
        <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {["ACTIVE","INACTIVE","ON_LEAVE"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        {loading ? (
          <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
        ) : teachers.length === 0 ? (
          <div style={s.empty}><p style={s.emptyTxt}>No teachers found</p></div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["Employee ID","Name","Specialization","Designation","Phone","Status","Actions"].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teachers.map((t, i) => {
                const sc = STATUS_COLORS[t.status] || STATUS_COLORS.INACTIVE;
                return (
                  <tr key={t.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                    <td style={s.td}><span style={s.idBadge}>{t.employeeId}</span></td>
                    <td style={s.td}>
                      <div style={s.nameCell}>
                        <div style={s.avatar}>{t.firstName?.[0]}{t.lastName?.[0]}</div>
                        <div>
                          <p style={s.namePrimary}>{t.firstName} {t.lastName}</p>
                          <p style={s.nameSub}>{t.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={s.td}><span style={s.specText}>{t.specialization || "—"}</span></td>
                    <td style={s.td}><span style={s.desigText}>{t.designation || "—"}</span></td>
                    <td style={s.td}><span style={s.phoneText}>{t.phone || "—"}</span></td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>
                        {t.status}
                      </span>
                    </td>
                    <td style={s.td}>
                      <div style={s.actions}>
                        <button style={s.editBtn} onClick={() => openEdit(t)}>Edit</button>
                        <button style={s.delBtn} onClick={() => setDeleteId(t.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <div style={s.footer}><span style={s.footerTxt}>Showing {teachers.length} teachers</span></div>

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{editItem ? "EDITING" : "NEW TEACHER"}</p>
                <h2 style={s.modalTitle}>{editItem ? "Update Teacher" : "Add Teacher"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <Section title="Personal Info">
                <Grid2>
                  <F label="First Name" value={form.firstName} onChange={fc("firstName")} required />
                  <F label="Last Name" value={form.lastName} onChange={fc("lastName")} required />
                  <F label="Email" type="email" value={form.email} onChange={fc("email")} required />
                  <F label="Phone" value={form.phone} onChange={fc("phone")} />
                  <F label="Date of Birth" type="date" value={form.dateOfBirth} onChange={fc("dateOfBirth")} />
                  <Sel label="Gender" value={form.gender} onChange={fc("gender")} opts={["MALE","FEMALE","OTHER"]} />
                  <Sel label="Blood Group" value={form.bloodGroup} onChange={fc("bloodGroup")} opts={["A+","A-","B+","B-","O+","O-","AB+","AB-"]} />
                  <Sel label="Status" value={form.status} onChange={fc("status")} opts={["ACTIVE","INACTIVE","ON_LEAVE"]} />
                </Grid2>
                <F label="Address" value={form.address} onChange={fc("address")} full />
              </Section>
              <Section title="Professional Info">
                <Grid2>
                  <F label="Qualification" value={form.qualification} onChange={fc("qualification")} />
                  <F label="Specialization" value={form.specialization} onChange={fc("specialization")} />
                  <F label="Designation" value={form.designation} onChange={fc("designation")} />
                  <F label="Assigned Class" value={form.assignedClass} onChange={fc("assignedClass")} />
                  <F label="Joining Date" type="date" value={form.joiningDate} onChange={fc("joiningDate")} />
                  <F label="Experience (Years)" type="number" value={form.experienceYears} onChange={fc("experienceYears")} />
                </Grid2>
                <F label="Subjects (comma separated)" value={form.subjects} onChange={fc("subjects")} full />
              </Section>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update" : "Add Teacher"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={s.confirmIcon}>⚠</p>
            <h3 style={s.confirmTitle}>Delete Teacher?</h3>
            <p style={s.confirmTxt}>This cannot be undone.</p>
            <div style={s.confirmBtns}>
              <button style={s.cancelBtn} onClick={() => setDeleteId(null)}>Cancel</button>
              <button style={s.confirmDel} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Section = ({ title, children }) => (
  <div style={{ marginTop: 24 }}>
    <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 14px 0", paddingBottom: 8, borderBottom: "1px solid #1a2540" }}>{title}</p>
    {children}
  </div>
);
const Grid2 = ({ children }) => <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>{children}</div>;
const F = ({ label, value, onChange, type = "text", required, full }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, ...(full ? { gridColumn: "1 / -1" } : {}) }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} />
  </div>
);
const Sel = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", cursor: "pointer" }}
      value={value} onChange={onChange}>
      <option value="">Select...</option>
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
  filters: { display: "flex", gap: 12, marginBottom: 20, alignItems: "center" },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", background: "#0d1117", border: "1px solid #1a2540" },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia', serif" },
  clearBtn: { background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px", fontSize: 14 },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif", cursor: "pointer", outline: "none" },
  tableWrap: { border: "1px solid #1a2540", overflowX: "auto" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: { padding: "14px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "14px 16px", verticalAlign: "middle" },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  nameCell: { display: "flex", alignItems: "center", gap: 12 },
  avatar: { width: 34, height: 34, background: "linear-gradient(135deg, #1a2540, #0d1929)", border: "1px solid #1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#c8a96e", fontWeight: 700, flexShrink: 0 },
  namePrimary: { color: "#e8dcc8", fontSize: 14, margin: "0 0 2px 0" },
  nameSub: { color: "#4a5568", fontSize: 11, margin: 0 },
  specText: { color: "#6b7fa3", fontSize: 13 },
  desigText: { color: "#6b7fa3", fontSize: 12 },
  phoneText: { color: "#6b7fa3", fontSize: 12 },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  actions: { display: "flex", gap: 8 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  footer: { padding: "12px 16px", borderTop: "1px solid #1a2540", background: "#080c14" },
  footerTxt: { color: "#4a5568", fontSize: 11, letterSpacing: 1 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 720, maxHeight: "90vh", overflowY: "auto" },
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
  confirmIcon: { fontSize: 32, color: "#f87171", margin: "0 0 16px 0" },
  confirmTitle: { color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px 0" },
  confirmTxt: { color: "#4a5568", fontSize: 13, margin: "0 0 28px 0" },
  confirmBtns: { display: "flex", gap: 12, justifyContent: "center" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};