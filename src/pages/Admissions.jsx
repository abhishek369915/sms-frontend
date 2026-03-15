import { useState, useEffect, useCallback } from "react";
import { admissionService } from "../services/extraServices";

const STATUS_COLORS = {
  PENDING:    { bg: "rgba(251,191,36,0.1)",  color: "#fbbf24", border: "rgba(251,191,36,0.3)"  },
  REVIEWING:  { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  ACCEPTED:   { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  REJECTED:   { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
  WAITLISTED: { bg: "rgba(167,139,250,0.1)", color: "#a78bfa", border: "rgba(167,139,250,0.3)" },
};

export default function Admissions() {
  const [apps,    setApps]    = useState([]);
  const [stats,   setStats]   = useState({});
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("");
  const [selected, setSelected] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm]   = useState({ status: "REVIEWING", notes: "" });
  const [toast,   setToast]   = useState(null);
  const [saving,  setSaving]  = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        admissionService.getAll({ search, status: filter }),
        admissionService.getStats(),
      ]);
      setApps(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filter]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openReview = (app) => {
    setReviewModal(app);
    setReviewForm({ status: app.status || "REVIEWING", notes: app.reviewNotes || "" });
  };

  const handleReview = async () => {
    setSaving(true);
    try {
      await admissionService.updateStatus(reviewModal.id, reviewForm.status, reviewForm.notes);
      showToast(`Application ${reviewForm.status.toLowerCase()}!`);
      setReviewModal(null); setSelected(null); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Admission Applications</h1></div>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total",      value: stats.total     ?? "—", color: "#e8dcc8" },
          { label: "Pending",    value: stats.pending   ?? "—", color: "#fbbf24" },
          { label: "Reviewing",  value: stats.reviewing ?? "—", color: "#6b7fa3" },
          { label: "Accepted",   value: stats.accepted  ?? "—", color: "#34d399" },
          { label: "Rejected",   value: stats.rejected  ?? "—", color: "#f87171" },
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
          <input style={s.searchInput} placeholder="Search by name, email, application number..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button style={{ background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px" }} onClick={() => setSearch("")}>✕</button>}
        </div>
        <select style={s.filter} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {["PENDING","REVIEWING","ACCEPTED","REJECTED","WAITLISTED"].map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* List */}
      {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
      : apps.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No applications found</p></div>
      : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {apps.map(app => {
            const sc = STATUS_COLORS[app.status] || STATUS_COLORS.PENDING;
            return (
              <div key={app.id} style={s.appCard}>
                <div style={s.appLeft}>
                  <span style={{ fontSize: 10, color: "#c8a96e", letterSpacing: 2, fontFamily: "monospace" }}>{app.applicationNumber}</span>
                  <div>
                    <p style={s.appName}>{app.studentName}</p>
                    <p style={s.appSub}>Grade {app.applyingForGrade} · {app.fatherName} · {app.primaryPhone}</p>
                  </div>
                  <span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{app.status}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ color: "#4a5568", fontSize: 11 }}>{app.createdAt?.split("T")[0]}</span>
                  <button style={s.viewBtn} onClick={() => setSelected(app)}>View</button>
                  <button style={s.reviewBtn} onClick={() => openReview(app)}>Review</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{selected.applicationNumber}</p>
                <h2 style={s.modalTitle}>{selected.studentName}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={{ padding: "24px 32px", display: "flex", flexDirection: "column", gap: 20 }}>
              <Section title="Student Information">
                <Grid2>
                  <InfoRow label="Full Name"     value={selected.studentName} />
                  <InfoRow label="Date of Birth" value={selected.dateOfBirth} />
                  <InfoRow label="Gender"        value={selected.gender} />
                  <InfoRow label="Blood Group"   value={selected.bloodGroup} />
                  <InfoRow label="Grade Applied" value={selected.applyingForGrade} />
                  <InfoRow label="Academic Year" value={selected.academicYear} />
                  <InfoRow label="Previous School" value={selected.previousSchool} />
                  <InfoRow label="Previous %"    value={selected.previousPercentage} />
                </Grid2>
              </Section>
              <Section title="Parent Information">
                <Grid2>
                  <InfoRow label="Father's Name" value={selected.fatherName} />
                  <InfoRow label="Father's Phone" value={selected.fatherPhone} />
                  <InfoRow label="Father's Email" value={selected.fatherEmail} />
                  <InfoRow label="Occupation"    value={selected.fatherOccupation} />
                  <InfoRow label="Mother's Name" value={selected.motherName} />
                  <InfoRow label="Mother's Phone" value={selected.motherPhone} />
                </Grid2>
              </Section>
              <Section title="Contact & Address">
                <Grid2>
                  <InfoRow label="Primary Phone" value={selected.primaryPhone} />
                  <InfoRow label="Primary Email" value={selected.primaryEmail} />
                  <InfoRow label="Address"       value={selected.address} />
                  <InfoRow label="City"          value={selected.city} />
                  <InfoRow label="State"         value={selected.state} />
                  <InfoRow label="Pincode"       value={selected.pincode} />
                </Grid2>
              </Section>
              {selected.documentsSubmitted?.length > 0 && (
                <Section title="Documents Submitted">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {selected.documentsSubmitted.map((d,i) => (
                      <span key={i} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "4px 12px", fontSize: 11 }}>✓ {d}</span>
                    ))}
                  </div>
                </Section>
              )}
              {selected.reviewNotes && (
                <Section title="Review Notes">
                  <p style={{ color: "#6b7fa3", fontSize: 13, margin: 0 }}>{selected.reviewNotes}</p>
                </Section>
              )}
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 16, borderTop: "1px solid #1a2540" }}>
                <button style={s.cancelBtn} onClick={() => setSelected(null)}>Close</button>
                <button style={s.saveBtn} onClick={() => { openReview(selected); setSelected(null); }}>Review Application →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div style={s.overlay}>
          <div style={{ ...s.modal, maxWidth: 480 }}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>REVIEW APPLICATION</p>
                <h2 style={s.modalTitle}>{reviewModal.studentName}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setReviewModal(null)}>✕</button>
            </div>
            <div style={{ padding: "24px 32px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 8 }}>Update Status</label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["REVIEWING","ACCEPTED","REJECTED","WAITLISTED"].map(st => {
                      const sc = STATUS_COLORS[st];
                      return (
                        <button key={st} style={{ padding: "8px 16px", border: `1px solid ${reviewForm.status === st ? sc.color : "#1a2540"}`, background: reviewForm.status === st ? sc.bg : "transparent", color: reviewForm.status === st ? sc.color : "#4a5568", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif", letterSpacing: 1 }}
                          onClick={() => setReviewForm(p => ({ ...p, status: st }))}>
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 8 }}>Notes / Feedback</label>
                  <textarea style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "12px 14px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", minHeight: 100, resize: "vertical", boxSizing: "border-box" }}
                    value={reviewForm.notes} onChange={e => setReviewForm(p => ({ ...p, notes: e.target.value }))} placeholder="Add review notes..." />
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 24, paddingTop: 20, borderTop: "1px solid #1a2540" }}>
                <button style={s.cancelBtn} onClick={() => setReviewModal(null)}>Cancel</button>
                <button style={s.saveBtn} onClick={handleReview} disabled={saving}>{saving ? "Saving..." : "Submit Review"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
  <div>
    <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 12px", borderBottom: "1px solid #1a2540", paddingBottom: 8 }}>{title}</p>
    {children}
  </div>
);
const Grid2 = ({ children }) => <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>;
const InfoRow = ({ label, value }) => (
  <div>
    <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 1, margin: "0 0 2px", textTransform: "uppercase" }}>{label}</p>
    <p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{value || "—"}</p>
  </div>
);

const s = {
  page: { fontFamily: "'Georgia',serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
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
  appCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  appLeft: { display: "flex", alignItems: "center", gap: 16 },
  appName: { color: "#e8dcc8", fontSize: 14, margin: "0 0 3px" },
  appSub: { color: "#4a5568", fontSize: 11, margin: 0 },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: "1px solid", flexShrink: 0 },
  viewBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  reviewBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 720, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  saveBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
};