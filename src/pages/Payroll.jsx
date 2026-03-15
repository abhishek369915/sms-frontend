import { useState, useEffect, useCallback } from "react";
import { payrollService } from "../services/extraServices";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const EMPTY = {
  staffName: "", staffId: "", designation: "", department: "",
  month: "January", year: 2026,
  basicSalary: "", hra: "", da: "", ta: "", medicalAllowance: "", otherAllowances: "",
  providentFund: "", professionalTax: "", incomeTax: "", loanDeduction: "", otherDeductions: "",
  workingDays: 26, presentDays: "", leaveDays: "", lopDays: 0,
  bankAccount: "", status: "DRAFT", remarks: "",
};

export default function Payroll() {
  const [records,  setRecords]  = useState([]);
  const [stats,    setStats]    = useState({});
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [payslip,  setPayslip]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [toast,    setToast]    = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [payForm,  setPayForm]  = useState({ paymentMode: "BANK_TRANSFER", transactionId: "" });

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        payrollService.getAll({ search, status: filter }),
        payrollService.getStats(),
      ]);
      setRecords(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filter]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setEditItem(null); setShowForm(true); };
  const openEdit = (r) => { setForm({ ...r }); setEditItem(r); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, year: parseInt(form.year), workingDays: parseInt(form.workingDays), presentDays: parseInt(form.presentDays), lopDays: parseInt(form.lopDays) || 0,
        basicSalary: parseFloat(form.basicSalary) || 0, hra: parseFloat(form.hra) || 0, da: parseFloat(form.da) || 0, ta: parseFloat(form.ta) || 0,
        medicalAllowance: parseFloat(form.medicalAllowance) || 0, otherAllowances: parseFloat(form.otherAllowances) || 0,
        providentFund: parseFloat(form.providentFund) || 0, professionalTax: parseFloat(form.professionalTax) || 0,
        incomeTax: parseFloat(form.incomeTax) || 0, loanDeduction: parseFloat(form.loanDeduction) || 0, otherDeductions: parseFloat(form.otherDeductions) || 0,
      };
      if (editItem) await payrollService.update(editItem.id, payload);
      else await payrollService.create(payload);
      showToast(editItem ? "Payroll updated!" : "Payroll created!");
      setShowForm(false); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handlePay = async () => {
    try {
      await payrollService.processPayment(payModal.id, payForm.paymentMode, payForm.transactionId);
      showToast("Payment processed!"); setPayModal(null); load();
    } catch (err) { showToast(err.message, "error"); }
  };

  const handleDelete = async () => {
    try { await payrollService.delete(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const STATUS_COLORS = {
    DRAFT:     { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
    PROCESSED: { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
    PAID:      { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Staff Payroll</h1></div>
        <button style={s.addBtn} onClick={openAdd}>+ New Payroll</button>
      </div>

      <div style={s.statsRow}>
        {[
          { label: "Total",    value: stats.total    ?? "—", color: "#e8dcc8" },
          { label: "Draft",    value: stats.draft    ?? "—", color: "#6b7fa3" },
          { label: "Paid",     value: stats.paid     ?? "—", color: "#34d399" },
          { label: "Total Paid", value: stats.totalPaidAmount ? `₹${(stats.totalPaidAmount/1000).toFixed(1)}k` : "—", color: "#c8a96e" },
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
          <input style={s.searchInput} placeholder="Search staff..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select style={s.filter} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {["DRAFT","PROCESSED","PAID"].map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      : records.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No payroll records found</p></div>
      : (
        <table style={s.table}>
          <thead>
            <tr>{["Code","Staff","Designation","Pay Period","Gross","Deductions","Net","Status","Actions"].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {records.map(r => {
              const sc = STATUS_COLORS[r.status] || STATUS_COLORS.DRAFT;
              return (
                <tr key={r.id} style={s.tr}>
                  <td style={{ ...s.td, color: "#c8a96e", fontFamily: "monospace", fontSize: 11 }}>{r.payrollCode}</td>
                  <td style={s.td}>{r.staffName}</td>
                  <td style={{ ...s.td, color: "#6b7fa3" }}>{r.designation}</td>
                  <td style={s.td}>{r.payPeriod}</td>
                  <td style={s.td}>₹{r.grossSalary?.toLocaleString()}</td>
                  <td style={{ ...s.td, color: "#f87171" }}>₹{r.totalDeductions?.toLocaleString()}</td>
                  <td style={{ ...s.td, color: "#34d399", fontWeight: 700 }}>₹{r.netSalary?.toLocaleString()}</td>
                  <td style={s.td}>
                    <span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{r.status}</span>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={s.smBtn} onClick={() => setPayslip(r)}>View</button>
                      <button style={s.smBtn} onClick={() => openEdit(r)}>Edit</button>
                      {r.status !== "PAID" && <button style={{ ...s.smBtn, color: "#34d399", borderColor: "rgba(16,185,129,0.3)" }} onClick={() => setPayModal(r)}>Pay</button>}
                      <button style={{ ...s.smBtn, color: "#f87171", borderColor: "rgba(239,68,68,0.3)" }} onClick={() => setDeleteId(r.id)}>Del</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* Payslip Modal */}
      {payslip && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setPayslip(null)}>
          <div style={{ ...s.modal, maxWidth: 560 }}>
            <div style={{ padding: "28px 32px", borderBottom: "1px solid #1a2540", display: "flex", justifyContent: "space-between" }}>
              <div>
                <p style={s.modalMeta}>PAYSLIP</p>
                <h2 style={s.modalTitle}>{payslip.payPeriod}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setPayslip(null)}>✕</button>
            </div>
            <div style={{ padding: "24px 32px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                <InfoRow label="Staff Name"   value={payslip.staffName} />
                <InfoRow label="Designation"  value={payslip.designation} />
                <InfoRow label="Department"   value={payslip.department} />
                <InfoRow label="Pay Period"   value={payslip.payPeriod} />
                <InfoRow label="Working Days" value={payslip.workingDays} />
                <InfoRow label="Present Days" value={payslip.presentDays} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div>
                  <p style={{ color: "#34d399", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Earnings</p>
                  {[["Basic", payslip.basicSalary],["HRA", payslip.hra],["DA", payslip.da],["TA", payslip.ta],["Medical", payslip.medicalAllowance],["Others", payslip.otherAllowances]].filter(([,v]) => v > 0).map(([l,v]) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ color: "#6b7fa3", fontSize: 12 }}>{l}</span>
                      <span style={{ color: "#e8dcc8", fontSize: 12 }}>₹{v?.toLocaleString()}</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #1a2540", paddingTop: 8, marginTop: 8 }}>
                    <span style={{ color: "#34d399", fontSize: 12, fontWeight: 700 }}>Gross</span>
                    <span style={{ color: "#34d399", fontSize: 14 }}>₹{payslip.grossSalary?.toLocaleString()}</span>
                  </div>
                </div>
                <div>
                  <p style={{ color: "#f87171", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Deductions</p>
                  {[["PF", payslip.providentFund],["Prof Tax", payslip.professionalTax],["Income Tax", payslip.incomeTax],["Loan", payslip.loanDeduction],["Others", payslip.otherDeductions]].filter(([,v]) => v > 0).map(([l,v]) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ color: "#6b7fa3", fontSize: 12 }}>{l}</span>
                      <span style={{ color: "#f87171", fontSize: 12 }}>₹{v?.toLocaleString()}</span>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #1a2540", paddingTop: 8, marginTop: 8 }}>
                    <span style={{ color: "#f87171", fontSize: 12, fontWeight: 700 }}>Total</span>
                    <span style={{ color: "#f87171", fontSize: 14 }}>₹{payslip.totalDeductions?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div style={{ background: "#080c14", border: "1px solid #c8a96e", padding: "16px 20px", marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#c8a96e", fontSize: 13, letterSpacing: 2, textTransform: "uppercase" }}>Net Salary</span>
                <span style={{ color: "#c8a96e", fontSize: 24 }}>₹{payslip.netSalary?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {payModal && (
        <div style={s.overlay}>
          <div style={{ ...s.confirm, maxWidth: 400 }}>
            <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, margin: "0 0 16px", textTransform: "uppercase" }}>Process Payment</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 18, fontWeight: 400, margin: "0 0 4px" }}>{payModal.staffName}</h3>
            <p style={{ color: "#34d399", fontSize: 22, margin: "0 0 24px" }}>₹{payModal.netSalary?.toLocaleString()}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, textAlign: "left" }}>
              <div>
                <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Payment Mode</label>
                <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%" }}
                  value={payForm.paymentMode} onChange={e => setPayForm(p => ({ ...p, paymentMode: e.target.value }))}>
                  {["BANK_TRANSFER","CASH","CHEQUE"].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Transaction ID</label>
                <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
                  value={payForm.transactionId} onChange={e => setPayForm(p => ({ ...p, transactionId: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24 }}>
              <button style={s.cancelBtn} onClick={() => setPayModal(null)}>Cancel</button>
              <button style={s.saveBtn} onClick={handlePay}>Confirm Payment</button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>PAYROLL</p><h2 style={s.modalTitle}>{editItem ? "Edit Payroll" : "New Payroll"}</h2></div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <FI label="Staff Name"   value={form.staffName}   onChange={fc("staffName")} required />
                <FI label="Designation"  value={form.designation} onChange={fc("designation")} />
                <FI label="Department"   value={form.department}  onChange={fc("department")} />
                <FI label="Bank Account" value={form.bankAccount} onChange={fc("bankAccount")} />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Month</label>
                  <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
                    value={form.month} onChange={fc("month")}>
                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <FI label="Year" type="number" value={form.year} onChange={fc("year")} />
                <p style={{ gridColumn: "1/-1", color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "8px 0 0" }}>Earnings (₹)</p>
                <FI label="Basic Salary"       type="number" value={form.basicSalary}       onChange={fc("basicSalary")} required />
                <FI label="HRA"                type="number" value={form.hra}               onChange={fc("hra")} />
                <FI label="DA"                 type="number" value={form.da}                onChange={fc("da")} />
                <FI label="TA"                 type="number" value={form.ta}                onChange={fc("ta")} />
                <FI label="Medical Allowance"  type="number" value={form.medicalAllowance}  onChange={fc("medicalAllowance")} />
                <FI label="Other Allowances"   type="number" value={form.otherAllowances}   onChange={fc("otherAllowances")} />
                <p style={{ gridColumn: "1/-1", color: "#f87171", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "8px 0 0" }}>Deductions (₹)</p>
                <FI label="Provident Fund"     type="number" value={form.providentFund}     onChange={fc("providentFund")} />
                <FI label="Professional Tax"   type="number" value={form.professionalTax}   onChange={fc("professionalTax")} />
                <FI label="Income Tax"         type="number" value={form.incomeTax}         onChange={fc("incomeTax")} />
                <FI label="Loan Deduction"     type="number" value={form.loanDeduction}     onChange={fc("loanDeduction")} />
                <FI label="Other Deductions"   type="number" value={form.otherDeductions}   onChange={fc("otherDeductions")} />
                <p style={{ gridColumn: "1/-1", color: "#6b7fa3", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "8px 0 0" }}>Attendance</p>
                <FI label="Working Days"  type="number" value={form.workingDays}  onChange={fc("workingDays")} />
                <FI label="Present Days"  type="number" value={form.presentDays}  onChange={fc("presentDays")} />
                <FI label="Leave Days"    type="number" value={form.leaveDays}    onChange={fc("leaveDays")} />
                <FI label="LOP Days"      type="number" value={form.lopDays}      onChange={fc("lopDays")} />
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
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 28px" }}>Delete this payroll record?</h3>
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

const InfoRow = ({ label, value }) => (
  <div><p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 1, margin: "0 0 2px" }}>{label}</p><p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{value || "—"}</p></div>
);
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
  table: { width: "100%", borderCollapse: "collapse" },
  th: { background: "#080c14", color: "#4a5568", fontSize: 9, letterSpacing: 2, textTransform: "uppercase", padding: "10px 14px", textAlign: "left", borderBottom: "1px solid #1a2540" },
  tr: { borderBottom: "1px solid #0d1117" },
  td: { padding: "12px 14px", fontSize: 13, color: "#e8dcc8", background: "#0d1117" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  smBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "4px 10px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia',serif" },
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