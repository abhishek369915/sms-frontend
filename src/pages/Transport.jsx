import { useState, useEffect, useCallback } from "react";
import { transportService } from "../services/extraServices";

const EMPTY = {
  routeName: "", busNumber: "", driverName: "", driverPhone: "",
  conductorName: "", conductorPhone: "", vehicleCapacity: "",
  departureTime: "", arrivalTime: "", returnTime: "",
  monthlyFee: "", academicYear: "2025-2026", status: "ACTIVE",
  stops: [],
};
const EMPTY_STOP = { stopNumber: 1, stopName: "", landmark: "", pickupTime: "", dropTime: "", distanceFromSchool: "" };

export default function Transport() {
  const [routes,  setRoutes]  = useState([]);
  const [stats,   setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form,    setForm]    = useState(EMPTY);
  const [toast,   setToast]   = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [expanded, setExpanded] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([transportService.getAll(), transportService.getStats()]);
      setRoutes(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm({ ...EMPTY, stops: [] }); setEditItem(null); setShowForm(true); };
  const openEdit = (r) => { setForm({ ...r, monthlyFee: r.monthlyFee?.toString() }); setEditItem(r); setShowForm(true); };

  const addStop    = () => setForm(p => ({ ...p, stops: [...p.stops, { ...EMPTY_STOP, stopNumber: p.stops.length + 1 }] }));
  const removeStop = (i) => setForm(p => ({ ...p, stops: p.stops.filter((_, idx) => idx !== i) }));
  const updateStop = (i, field, value) => {
    const stops = [...form.stops];
    stops[i] = { ...stops[i], [field]: value };
    setForm(p => ({ ...p, stops }));
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, monthlyFee: parseFloat(form.monthlyFee) || 0 };
      if (editItem) await transportService.update(editItem.id, payload);
      else await transportService.create(payload);
      showToast(editItem ? "Route updated!" : "Route created!");
      setShowForm(false); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await transportService.delete(deleteId); showToast("Route deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}
      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Transport</h1></div>
        <button style={s.addBtn} onClick={openAdd}>+ New Route</button>
      </div>

      <div style={s.statsRow}>
        {[
          { label: "Total Routes",    value: stats.totalRoutes   ?? "—", color: "#e8dcc8" },
          { label: "Active Routes",   value: stats.activeRoutes  ?? "—", color: "#34d399" },
          { label: "Students",        value: stats.totalStudents ?? "—", color: "#c8a96e" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      : routes.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No routes found</p></div>
      : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {routes.map(r => (
            <div key={r.id} style={s.routeCard}>
              <div style={s.routeTop} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                <div style={s.routeLeft}>
                  <span style={s.routeCode}>{r.routeCode}</span>
                  <span style={{ ...s.badge, background: r.status === "ACTIVE" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: r.status === "ACTIVE" ? "#34d399" : "#f87171", borderColor: r.status === "ACTIVE" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)" }}>{r.status}</span>
                  <h3 style={s.routeName}>{r.routeName}</h3>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={s.routeMeta}>🚌 {r.busNumber}</span>
                  <span style={s.routeMeta}>⏱ {r.departureTime} → {r.arrivalTime}</span>
                  <span style={s.routeMeta}>₹{r.monthlyFee}/mo</span>
                  <span style={s.routeMeta}>{r.stops?.length || 0} stops</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button style={s.editBtn} onClick={e => { e.stopPropagation(); openEdit(r); }}>Edit</button>
                    <button style={s.delBtn}  onClick={e => { e.stopPropagation(); setDeleteId(r.id); }}>Delete</button>
                  </div>
                  <span style={{ color: "#4a5568", fontSize: 12 }}>{expanded === r.id ? "▲" : "▼"}</span>
                </div>
              </div>
              {expanded === r.id && (
                <div style={s.routeDetail}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 20 }}>
                    <InfoBox label="Driver"    value={`${r.driverName} · ${r.driverPhone}`} />
                    <InfoBox label="Conductor" value={`${r.conductorName || "—"} · ${r.conductorPhone || "—"}`} />
                    <InfoBox label="Capacity"  value={`${r.vehicleCapacity} seats`} />
                    <InfoBox label="Departure" value={r.departureTime} />
                    <InfoBox label="Arrival"   value={r.arrivalTime} />
                    <InfoBox label="Return"    value={r.returnTime} />
                  </div>
                  {r.stops?.length > 0 && (
                    <div>
                      <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 12px" }}>Stops</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {r.stops.map((stop, i) => (
                          <div key={i} style={{ display: "flex", gap: 16, padding: "10px 16px", background: "#080c14", border: "1px solid #1a2540", alignItems: "center" }}>
                            <span style={{ color: "#c8a96e", fontSize: 14, width: 24, textAlign: "center" }}>{stop.stopNumber}</span>
                            <div style={{ flex: 1 }}>
                              <p style={{ color: "#e8dcc8", fontSize: 13, margin: "0 0 2px" }}>{stop.stopName}</p>
                              {stop.landmark && <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{stop.landmark}</p>}
                            </div>
                            <span style={{ color: "#6b7fa3", fontSize: 11 }}>⏱ {stop.pickupTime}</span>
                            <span style={{ color: "#4a5568", fontSize: 11 }}>{stop.distanceFromSchool} km</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>TRANSPORT</p><h2 style={s.modalTitle}>{editItem ? "Edit Route" : "New Route"}</h2></div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ gridColumn: "1/-1" }}><FI label="Route Name" value={form.routeName} onChange={fc("routeName")} required /></div>
                <FI label="Bus Number"     value={form.busNumber}    onChange={fc("busNumber")} required />
                <FI label="Capacity"       value={form.vehicleCapacity} onChange={fc("vehicleCapacity")} />
                <FI label="Driver Name"    value={form.driverName}   onChange={fc("driverName")} />
                <FI label="Driver Phone"   value={form.driverPhone}  onChange={fc("driverPhone")} />
                <FI label="Conductor Name" value={form.conductorName} onChange={fc("conductorName")} />
                <FI label="Conductor Phone" value={form.conductorPhone} onChange={fc("conductorPhone")} />
                <FI label="Departure Time" value={form.departureTime} onChange={fc("departureTime")} placeholder="07:00 AM" />
                <FI label="Arrival Time"   value={form.arrivalTime}  onChange={fc("arrivalTime")}  placeholder="08:00 AM" />
                <FI label="Return Time"    value={form.returnTime}   onChange={fc("returnTime")}   placeholder="04:30 PM" />
                <FI label="Monthly Fee (₹)" type="number" value={form.monthlyFee} onChange={fc("monthlyFee")} />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Status</label>
                  <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
                    value={form.status} onChange={fc("status")}>
                    {["ACTIVE","INACTIVE","MAINTENANCE"].map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: 0 }}>Stops ({form.stops.length})</p>
                  <button type="button" style={s.editBtn} onClick={addStop}>+ Add Stop</button>
                </div>
                {form.stops.map((stop, i) => (
                  <div key={i} style={{ background: "#080c14", border: "1px solid #1a2540", padding: "14px", marginBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <span style={{ color: "#c8a96e", fontSize: 11 }}>Stop {i + 1}</span>
                      <button type="button" style={{ ...s.delBtn, padding: "3px 10px", fontSize: 10 }} onClick={() => removeStop(i)}>Remove</button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                      <FI label="Stop Name"  value={stop.stopName}  onChange={e => updateStop(i,"stopName",e.target.value)} />
                      <FI label="Landmark"   value={stop.landmark || ""} onChange={e => updateStop(i,"landmark",e.target.value)} />
                      <FI label="Pickup"     value={stop.pickupTime || ""} onChange={e => updateStop(i,"pickupTime",e.target.value)} />
                      <FI label="Drop"       value={stop.dropTime || ""}   onChange={e => updateStop(i,"dropTime",e.target.value)} />
                      <FI label="Distance (km)" type="number" value={stop.distanceFromSchool || ""} onChange={e => updateStop(i,"distanceFromSchool",e.target.value)} />
                    </div>
                  </div>
                ))}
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
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Route?</h3>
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

const InfoBox = ({ label, value }) => (
  <div><p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 4px" }}>{label}</p><p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{value}</p></div>
);
const FI = ({ label, value, onChange, type = "text", placeholder, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} />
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
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  routeCard: { background: "#0d1117", border: "1px solid #1a2540" },
  routeTop: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", cursor: "pointer" },
  routeLeft: { display: "flex", alignItems: "center", gap: 12 },
  routeCode: { fontSize: 10, color: "#c8a96e", letterSpacing: 2, fontFamily: "monospace" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  routeName: { color: "#e8dcc8", fontSize: 15, fontWeight: 400, margin: 0 },
  routeMeta: { fontSize: 11, color: "#4a5568" },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  routeDetail: { padding: "20px", borderTop: "1px solid #1a2540", background: "#080c14" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 760, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  form: { padding: "20px 32px 32px" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  saveBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
};