import { useState, useEffect, useCallback } from "react";
import { feeService } from "../services/examFeeServices";
import { studentService } from "../services/apiServices";

const EMPTY_FEE = {
  studentId: "", studentName: "", studentRollId: "", className: "", grade: "",
  feeType: "TUITION", feeMonth: "", amount: "", paidAmount: 0,
  academicYear: "2025-2026", dueDate: "", remarks: "", status: "PENDING",
};

const STATUS_COLORS = {
  PAID:    { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  PENDING: { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  PARTIAL: { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  OVERDUE: { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
  WAIVED:  { bg: "rgba(139,92,246,0.1)",  color: "#a78bfa", border: "rgba(139,92,246,0.3)"  },
};

export default function Fees() {
  const [fees, setFees]         = useState([]);
  const [stats, setStats]       = useState({});
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType]     = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showPayment, setShowPayment] = useState(null); // fee object
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState(EMPTY_FEE);
  const [paymentForm, setPaymentForm] = useState({ amount: "", paymentMode: "CASH", transactionId: "" });
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [f, st, stu] = await Promise.all([
        feeService.getAll({ search, status: filterStatus, feeType: filterType }),
        feeService.getStats(),
        studentService.getAll(),
      ]);
      setFees(f); setStats(st); setStudents(stu);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filterStatus, filterType]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd = () => { setForm(EMPTY_FEE); setFormError(""); setShowForm(true); };

  const handleStudentSelect = (studentId) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      setForm(prev => ({
        ...prev, studentId,
        studentName: `${student.firstName} ${student.lastName}`,
        studentRollId: student.studentId,
        className: student.className || "",
        grade: student.grade?.toString() || "",
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0, amount: parseFloat(form.amount) || 0, paidAmount: parseFloat(form.paidAmount) || 0 };
      await feeService.create(payload);
      showToast("Fee record created!"); setShowForm(false); load();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleCollect = async () => {
    if (!paymentForm.amount || parseFloat(paymentForm.amount) <= 0) {
      showToast("Enter valid amount", "error"); return;
    }
    setSaving(true);
    try {
      await feeService.collectPayment(showPayment.id, parseFloat(paymentForm.amount), paymentForm.paymentMode, paymentForm.transactionId);
      showToast("Payment collected!"); setShowPayment(null); setPaymentForm({ amount: "", paymentMode: "CASH", transactionId: "" }); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await feeService.delete(deleteId); showToast("Fee record deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Fee Management</h1>
        </div>
        <button style={s.addBtn} onClick={openAdd}>+ Add Fee Record</button>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total Billed",     value: `₹${(stats.totalBilled || 0).toLocaleString()}`, color: "#e8dcc8" },
          { label: "Collected",        value: `₹${(stats.totalPaid || 0).toLocaleString()}`,   color: "#34d399" },
          { label: "Outstanding",      value: `₹${(stats.totalDue || 0).toLocaleString()}`,    color: "#f87171" },
          { label: "Collection Rate",  value: `${stats.collectionRate ?? 0}%`,                  color: "#c8a96e" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Status mini row */}
      <div style={s.statusRow}>
        {[
          { label: "Paid",    value: stats.paid    ?? 0, ...STATUS_COLORS.PAID    },
          { label: "Pending", value: stats.pending ?? 0, ...STATUS_COLORS.PENDING },
          { label: "Partial", value: stats.partial ?? 0, ...STATUS_COLORS.PARTIAL },
          { label: "Overdue", value: stats.overdue ?? 0, ...STATUS_COLORS.OVERDUE },
        ].map(st => (
          <div key={st.label} style={{ ...s.statusCard, background: st.bg, borderColor: st.border }}>
            <span style={{ color: st.color, fontSize: 18, fontWeight: 400 }}>{st.value}</span>
            <span style={{ color: st.color, fontSize: 10, letterSpacing: 2, textTransform: "uppercase", opacity: 0.7 }}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filters}>
        <div style={s.searchWrap}>
          <span style={s.searchIcon}>⌕</span>
          <input style={s.searchInput} placeholder="Search by student name, roll ID, class..."
            value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>}
        </div>
        <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {["PAID","PENDING","PARTIAL","OVERDUE","WAIVED"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={s.filter} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {["TUITION","TRANSPORT","LIBRARY","SPORTS","EXAM","MISC"].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
        : fees.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No fee records found</p></div>
        : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                {["Fee Code","Student","Class","Type","Month","Amount","Paid","Due","Status","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {fees.map((fee, i) => {
                const sc = STATUS_COLORS[fee.status] || STATUS_COLORS.PENDING;
                return (
                  <tr key={fee.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                    <td style={s.td}><span style={s.idBadge}>{fee.feeCode}</span></td>
                    <td style={s.td}>
                      <p style={{ color: "#e8dcc8", fontSize: 13, margin: "0 0 2px 0" }}>{fee.studentName}</p>
                      <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{fee.studentRollId}</p>
                    </td>
                    <td style={s.td}><span style={s.greyTxt}>{fee.className}</span></td>
                    <td style={s.td}><span style={s.typeBadge}>{fee.feeType}</span></td>
                    <td style={s.td}><span style={s.greyTxt}>{fee.feeMonth || "—"}</span></td>
                    <td style={s.td}><span style={s.amtTxt}>₹{fee.amount?.toLocaleString()}</span></td>
                    <td style={s.td}><span style={{ color: "#34d399", fontSize: 13 }}>₹{fee.paidAmount?.toLocaleString()}</span></td>
                    <td style={s.td}><span style={{ color: fee.dueAmount > 0 ? "#f87171" : "#4a5568", fontSize: 13 }}>₹{fee.dueAmount?.toLocaleString()}</span></td>
                    <td style={s.td}><span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{fee.status}</span></td>
                    <td style={s.td}>
                      <div style={s.actions}>
                        {fee.status !== "PAID" && (
                          <button style={s.collectBtn} onClick={() => { setShowPayment(fee); setPaymentForm({ amount: fee.dueAmount?.toString(), paymentMode: "CASH", transactionId: "" }); }}>
                            Collect
                          </button>
                        )}
                        <button style={s.delBtn} onClick={() => setDeleteId(fee.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <div style={s.footer}><span style={s.footerTxt}>Showing {fees.length} records</span></div>

      {/* Add Fee Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>NEW FEE RECORD</p>
                <h2 style={s.modalTitle}>Add Fee</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Student</label>
                  <select style={s.selectFull} value={form.studentId}
                    onChange={e => handleStudentSelect(e.target.value)} required>
                    <option value="">Select student...</option>
                    {students.map(st => <option key={st.id} value={st.id}>{st.firstName} {st.lastName} ({st.studentId})</option>)}
                  </select>
                </div>
                <FI label="Class" value={form.className} onChange={fc("className")} />
                <FI label="Academic Year" value={form.academicYear} onChange={fc("academicYear")} />
                <SI label="Fee Type" value={form.feeType} onChange={fc("feeType")} opts={["TUITION","TRANSPORT","LIBRARY","SPORTS","EXAM","MISC"]} />
                <FI label="Fee Month / Period" value={form.feeMonth} onChange={fc("feeMonth")} placeholder="e.g. MARCH-2026" />
                <FI label="Amount (₹)" type="number" value={form.amount} onChange={fc("amount")} required />
                <FI label="Initial Payment (₹)" type="number" value={form.paidAmount} onChange={fc("paidAmount")} />
                <FI label="Due Date" type="date" value={form.dueDate} onChange={fc("dueDate")} />
                <SI label="Status" value={form.status} onChange={fc("status")} opts={["PENDING","PARTIAL","PAID","OVERDUE","WAIVED"]} />
                <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Remarks</label>
                  <input style={s.inputFull} value={form.remarks} onChange={fc("remarks")} placeholder="Optional remarks..." />
                </div>
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : "Create Record"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collect Payment Modal */}
      {showPayment && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowPayment(null)}>
          <div style={{ ...s.modal, maxWidth: 440 }}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>COLLECT PAYMENT</p>
                <h2 style={s.modalTitle}>{showPayment.studentName}</h2>
                <p style={{ color: "#4a5568", fontSize: 12, margin: "4px 0 0 0" }}>{showPayment.feeType} — {showPayment.feeMonth}</p>
              </div>
              <button style={s.closeBtn} onClick={() => setShowPayment(null)}>✕</button>
            </div>
            <div style={{ padding: "20px 32px" }}>
              <div style={{ display: "flex", gap: 0, marginBottom: 20, background: "#080c14", border: "1px solid #1a2540" }}>
                {[
                  { label: "Total", value: `₹${showPayment.amount?.toLocaleString()}`, color: "#e8dcc8" },
                  { label: "Paid",  value: `₹${showPayment.paidAmount?.toLocaleString()}`, color: "#34d399" },
                  { label: "Due",   value: `₹${showPayment.dueAmount?.toLocaleString()}`,  color: "#f87171" },
                ].map(it => (
                  <div key={it.label} style={{ flex: 1, padding: "14px", textAlign: "center", borderRight: "1px solid #1a2540" }}>
                    <p style={{ color: it.color, fontSize: 18, margin: "0 0 4px 0" }}>{it.value}</p>
                    <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>{it.label}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <FI label="Payment Amount (₹)" type="number" value={paymentForm.amount}
                  onChange={e => setPaymentForm(p => ({ ...p, amount: e.target.value }))} required />
                <SI label="Payment Mode" value={paymentForm.paymentMode}
                  onChange={e => setPaymentForm(p => ({ ...p, paymentMode: e.target.value }))}
                  opts={["CASH","ONLINE","CHEQUE","DD"]} />
                <FI label="Transaction ID (optional)" value={paymentForm.transactionId}
                  onChange={e => setPaymentForm(p => ({ ...p, transactionId: e.target.value }))} />
              </div>
              <div style={s.modalFooter}>
                <button style={s.cancelBtn} onClick={() => setShowPayment(null)}>Cancel</button>
                <button style={s.saveBtn} onClick={handleCollect} disabled={saving}>{saving ? "Processing..." : "Collect Payment"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px 0" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px 0" }}>Delete Fee Record?</h3>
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

const FI = ({ label, value, onChange, type = "text", required, placeholder }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} placeholder={placeholder} />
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
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 16 },
  statCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 4 },
  statVal: { fontSize: 24, fontWeight: 400 },
  statLbl: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  statusRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 },
  statusCard: { padding: "12px 16px", border: "1px solid", display: "flex", justifyContent: "space-between", alignItems: "center" },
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
  th: { padding: "12px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "12px 16px", verticalAlign: "middle" },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  greyTxt: { color: "#6b7fa3", fontSize: 13 },
  typeBadge: { fontSize: 10, color: "#6b7fa3", letterSpacing: 1, textTransform: "uppercase" },
  amtTxt: { color: "#e8dcc8", fontSize: 14, fontFamily: "monospace" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  actions: { display: "flex", gap: 8 },
  collectBtn: { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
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
  selectFull: { background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%" },
  inputFull: { background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  saveBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};