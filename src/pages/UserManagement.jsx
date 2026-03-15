import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8090/api/auth";
const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("sms_token")}`,
});

const ROLE_OPTIONS = [
  { value: "ROLE_ADMIN",      label: "Admin",      color: "#f87171", desc: "Full access" },
  { value: "ROLE_TEACHER",    label: "Teacher",     color: "#c8a96e", desc: "Academic management" },
  { value: "ROLE_ACCOUNTANT", label: "Accountant",  color: "#fbbf24", desc: "Fees & payroll" },
  { value: "ROLE_STUDENT",    label: "Student",     color: "#34d399", desc: "Student portal" },
  { value: "ROLE_PARENT",     label: "Parent",      color: "#a78bfa", desc: "Parent portal" },
];

const ROLE_COLORS = {
  ROLE_ADMIN:      { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
  ROLE_TEACHER:    { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  ROLE_ACCOUNTANT: { bg: "rgba(251,191,36,0.1)",  color: "#fbbf24", border: "rgba(251,191,36,0.3)"  },
  ROLE_STUDENT:    { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  ROLE_PARENT:     { bg: "rgba(167,139,250,0.1)", color: "#a78bfa", border: "rgba(167,139,250,0.3)" },
  ROLE_USER:       { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
};

export default function UserManagement() {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editRoles, setEditRoles] = useState(null); // { userId, roles }
  const [deleteId, setDeleteId] = useState(null);
  const [form,     setForm]     = useState({ username: "", email: "", password: "", roles: ["ROLE_TEACHER"] });
  const [toast,    setToast]    = useState(null);
  const [saving,   setSaving]   = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users`, { headers: headers() });
      setUsers(await res.json());
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: "POST", headers: headers(), body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      showToast("User created!"); setShowForm(false);
      setForm({ username: "", email: "", password: "", roles: ["ROLE_TEACHER"] });
      load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleUpdateRoles = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/users/${editRoles.userId}/roles`, {
        method: "PUT", headers: headers(), body: JSON.stringify({ roles: new Set(editRoles.roles) }),
      });
      if (!res.ok) throw new Error("Failed");
      showToast("Roles updated!"); setEditRoles(null); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id) => {
    try {
      await fetch(`${API_BASE}/users/${id}/toggle`, { method: "PUT", headers: headers() });
      showToast("User status updated"); load();
    } catch (err) { showToast(err.message, "error"); }
  };

  const handleDelete = async () => {
    try {
      await fetch(`${API_BASE}/users/${deleteId}`, { method: "DELETE", headers: headers() });
      showToast("User deleted"); setDeleteId(null); load();
    } catch (err) { showToast(err.message, "error"); }
  };

  const toggleRole = (role) => {
    setForm(prev => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role],
    }));
  };

  const toggleEditRole = (role) => {
    setEditRoles(prev => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role],
    }));
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SYSTEM ADMINISTRATION</p>
          <h1 style={s.title}>User Management</h1>
        </div>
        <button style={s.addBtn} onClick={() => setShowForm(true)}>+ Create User</button>
      </div>

      {/* Role Legend */}
      <div style={s.roleLegend}>
        {ROLE_OPTIONS.map(r => (
          <div key={r.value} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: r.color }} />
            <span style={{ fontSize: 11, color: "#6b7fa3" }}>{r.label}</span>
            <span style={{ fontSize: 10, color: "#2a3a5a" }}>— {r.desc}</span>
          </div>
        ))}
      </div>

      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading users...</p></div>
      : (
        <div style={{ background: "#0d1117", border: "1px solid #1a2540" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr 80px 120px", background: "#080c14", borderBottom: "1px solid #1a2540" }}>
            {["Username","Email","Roles","Status","Actions"].map(h => (
              <div key={h} style={{ padding: "10px 16px", fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" }}>{h}</div>
            ))}
          </div>
          {users.map(u => (
            <div key={u.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr 80px 120px", borderBottom: "1px solid #0a0a0f", alignItems: "center" }}>
              <div style={{ padding: "12px 16px" }}>
                <p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{u.username}</p>
                <p style={{ color: "#4a5568", fontSize: 10, margin: "2px 0 0" }}>{u.id?.slice(-8)}</p>
              </div>
              <div style={{ padding: "12px 16px", color: "#6b7fa3", fontSize: 12 }}>{u.email}</div>
              <div style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", gap: 6 }}>
                {(Array.isArray(u.roles) ? u.roles : [...(u.roles || [])]).map(role => {
                  const rc = ROLE_COLORS[role] || ROLE_COLORS.ROLE_USER;
                  return (
                    <span key={role} style={{ background: rc.bg, color: rc.color, border: `1px solid ${rc.border}`, padding: "2px 8px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase" }}>
                      {role.replace("ROLE_","")}
                    </span>
                  );
                })}
              </div>
              <div style={{ padding: "12px 16px" }}>
                <span style={{ fontSize: 10, padding: "3px 8px", border: "1px solid", background: u.enabled ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: u.enabled ? "#34d399" : "#f87171", borderColor: u.enabled ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)" }}>
                  {u.enabled ? "ACTIVE" : "DISABLED"}
                </span>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", gap: 6 }}>
                <button style={s.smBtn} onClick={() => setEditRoles({ userId: u.id, roles: Array.isArray(u.roles) ? [...u.roles] : [...(u.roles || [])] })}>Roles</button>
                <button style={{ ...s.smBtn, color: u.enabled ? "#f87171" : "#34d399" }} onClick={() => handleToggle(u.id)}>
                  {u.enabled ? "Dis" : "Ena"}
                </button>
                <button style={{ ...s.smBtn, color: "#f87171", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => setDeleteId(u.id)}>Del</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create User Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{ ...s.modal, maxWidth: 480 }}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>USER MANAGEMENT</p><h2 style={s.modalTitle}>Create New User</h2></div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate} style={{ padding: "24px 32px 32px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <FI label="Username" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} required />
                <FI label="Email"    value={form.email}    onChange={e => setForm(p => ({ ...p, email: e.target.value }))}    required type="email" />
                <FI label="Password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required type="password" />
                <div>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 12 }}>Assign Roles</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {ROLE_OPTIONS.map(r => (
                      <label key={r.value} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: form.roles.includes(r.value) ? `${r.color}10` : "#0a0a0f", border: `1px solid ${form.roles.includes(r.value) ? r.color : "#1a2540"}`, cursor: "pointer" }}>
                        <input type="checkbox" checked={form.roles.includes(r.value)} onChange={() => toggleRole(r.value)} style={{ accentColor: r.color }} />
                        <div style={{ flex: 1 }}>
                          <span style={{ color: form.roles.includes(r.value) ? "#e8dcc8" : "#6b7fa3", fontSize: 13 }}>{r.label}</span>
                          <span style={{ color: "#4a5568", fontSize: 11, marginLeft: 8 }}>— {r.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24, paddingTop: 20, borderTop: "1px solid #1a2540" }}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Creating..." : "Create User"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Roles Modal */}
      {editRoles && (
        <div style={s.overlay}>
          <div style={{ ...s.modal, maxWidth: 420 }}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>USER ROLES</p><h2 style={s.modalTitle}>Update Roles</h2></div>
              <button style={s.closeBtn} onClick={() => setEditRoles(null)}>✕</button>
            </div>
            <div style={{ padding: "24px 32px 32px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
                {ROLE_OPTIONS.map(r => (
                  <label key={r.value} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: editRoles.roles.includes(r.value) ? `${r.color}10` : "#0a0a0f", border: `1px solid ${editRoles.roles.includes(r.value) ? r.color : "#1a2540"}`, cursor: "pointer" }}>
                    <input type="checkbox" checked={editRoles.roles.includes(r.value)} onChange={() => toggleEditRole(r.value)} style={{ accentColor: r.color }} />
                    <span style={{ color: editRoles.roles.includes(r.value) ? "#e8dcc8" : "#6b7fa3", fontSize: 13 }}>{r.label}</span>
                    <span style={{ color: "#4a5568", fontSize: 11 }}>— {r.desc}</span>
                  </label>
                ))}
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                <button style={s.cancelBtn} onClick={() => setEditRoles(null)}>Cancel</button>
                <button style={s.saveBtn} onClick={handleUpdateRoles} disabled={saving}>{saving ? "Saving..." : "Update Roles"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete User?</h3>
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
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} />
  </div>
);

const s = {
  page: { fontFamily: "'Georgia',serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  addBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  roleLegend: { display: "flex", gap: 24, marginBottom: 24, flexWrap: "wrap", padding: "14px 20px", background: "#0d1117", border: "1px solid #1a2540" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  smBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "4px 8px", fontSize: 9, cursor: "pointer", fontFamily: "'Georgia',serif", letterSpacing: 1 },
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