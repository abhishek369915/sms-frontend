import { useState } from "react";
import { admissionService } from "../services/extraServices";

const STEPS = ["Student Info", "Parent Info", "Address", "Documents"];

const EMPTY = {
  studentName: "", dateOfBirth: "", gender: "", nationality: "Indian",
  religion: "", bloodGroup: "", applyingForGrade: "", academicYear: "2025-2026",
  previousSchool: "", previousGrade: "", previousPercentage: "",
  fatherName: "", fatherOccupation: "", fatherPhone: "", fatherEmail: "",
  motherName: "", motherOccupation: "", motherPhone: "",
  address: "", city: "Hyderabad", state: "Telangana", pincode: "",
  primaryPhone: "", primaryEmail: "",
  documentsSubmitted: [],
};

const DOCS = ["Birth Certificate", "Previous Mark Sheet", "Transfer Certificate", "Aadhar Card", "Passport Photo", "Address Proof"];

export default function AdmissionForm({ onClose, onSuccess }) {
  const [step,    setStep]    = useState(0);
  const [form,    setForm]    = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(null);

  const fc = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));
  const toggleDoc = (doc) => setForm(p => ({
    ...p,
    documentsSubmitted: p.documentsSubmitted.includes(doc)
      ? p.documentsSubmitted.filter(d => d !== doc)
      : [...p.documentsSubmitted, doc],
  }));

  const handleSubmit = async () => {
    setSubmitting(true); setError("");
    try {
      const result = await admissionService.submit(form);
      setSuccess(result);
      onSuccess?.(result);
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  if (success) return (
    <div style={s.successWrap}>
      <div style={s.successCard}>
        <div style={s.successIcon}>✓</div>
        <p style={s.successMeta}>APPLICATION SUBMITTED</p>
        <h2 style={s.successTitle}>Thank You, {success.studentName}!</h2>
        <div style={s.appNumBox}>
          <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, margin: "0 0 8px" }}>APPLICATION NUMBER</p>
          <p style={{ color: "#c8a96e", fontSize: 24, margin: 0, fontFamily: "monospace" }}>{success.applicationNumber}</p>
        </div>
        <p style={{ color: "#6b7fa3", fontSize: 14, lineHeight: 1.8, margin: "0 0 28px" }}>
          We have received your application. Our admissions team will review it and contact you within 3-5 working days.
        </p>
        <p style={{ color: "#4a5568", fontSize: 12, margin: "0 0 24px" }}>
          Contact: <span style={{ color: "#c8a96e" }}>admissions@Abhishekhigh.edu</span> · <span style={{ color: "#c8a96e" }}>+91 98765 43210</span>
        </p>
        {onClose && (
          <button style={s.submitBtn} onClick={onClose}>Back to School Website</button>
        )}
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.formCard}>
        {/* Header */}
        <div style={s.formHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20, color: "#c8a96e" }}>⬡</span>
            <div>
              <p style={{ color: "#e8dcc8", fontSize: 13, letterSpacing: 2, margin: 0 }}>Abhishek HIGH SCHOOL</p>
              <p style={{ color: "#c8a96e", fontSize: 9, letterSpacing: 2, margin: 0 }}>ADMISSION APPLICATION 2025-2026</p>
            </div>
          </div>
          {onClose && <button style={{ background: "none", border: "1px solid #1a2540", color: "#6b7fa3", padding: "6px 12px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" }} onClick={onClose}>✕ Close</button>}
        </div>

        {/* Progress */}
        <div style={s.progress}>
          {STEPS.map((step_label, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", border: `2px solid ${i <= step ? "#c8a96e" : "#1a2540"}`, background: i < step ? "#c8a96e" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: i < step ? "#0a0a0f" : i === step ? "#c8a96e" : "#2a3a5a", fontSize: 12 }}>
                  {i < step ? "✓" : i + 1}
                </div>
                <span style={{ fontSize: 9, color: i === step ? "#c8a96e" : "#2a3a5a", letterSpacing: 1, textTransform: "uppercase", whiteSpace: "nowrap" }}>{step_label}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ flex: 1, height: 1, background: i < step ? "#c8a96e" : "#1a2540", marginBottom: 20 }} />}
            </div>
          ))}
        </div>

        {error && <div style={s.errBox}>⚠ {error}</div>}

        <div style={s.formBody}>
          {/* Step 0: Student Info */}
          {step === 0 && (
            <div style={s.grid}>
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Student Information</p></div>
              <FI label="Full Name"          value={form.studentName}       onChange={fc("studentName")} required />
              <FI label="Date of Birth"      value={form.dateOfBirth}       onChange={fc("dateOfBirth")} type="date" required />
              <SI label="Gender"             value={form.gender}            onChange={fc("gender")} opts={["","Male","Female","Other"]} />
              <SI label="Blood Group"        value={form.bloodGroup}        onChange={fc("bloodGroup")} opts={["","A+","A-","B+","B-","AB+","AB-","O+","O-"]} />
              <FI label="Nationality"        value={form.nationality}       onChange={fc("nationality")} />
              <FI label="Religion"           value={form.religion}          onChange={fc("religion")} />
              <SI label="Applying for Grade" value={form.applyingForGrade}  onChange={fc("applyingForGrade")} opts={["","Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","Grade 7","Grade 8","Grade 9","Grade 10","Grade 11","Grade 12"]} required />
              <FI label="Academic Year"      value={form.academicYear}      onChange={fc("academicYear")} />
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Previous School</p></div>
              <FI label="Previous School Name"   value={form.previousSchool}      onChange={fc("previousSchool")} />
              <FI label="Previous Grade"         value={form.previousGrade}       onChange={fc("previousGrade")} />
              <FI label="Previous Percentage (%)" value={form.previousPercentage} onChange={fc("previousPercentage")} />
            </div>
          )}

          {/* Step 1: Parent Info */}
          {step === 1 && (
            <div style={s.grid}>
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Father's Information</p></div>
              <FI label="Father's Name"       value={form.fatherName}       onChange={fc("fatherName")} required />
              <FI label="Occupation"          value={form.fatherOccupation} onChange={fc("fatherOccupation")} />
              <FI label="Phone"               value={form.fatherPhone}      onChange={fc("fatherPhone")} required />
              <FI label="Email"               value={form.fatherEmail}      onChange={fc("fatherEmail")} type="email" />
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Mother's Information</p></div>
              <FI label="Mother's Name"       value={form.motherName}       onChange={fc("motherName")} required />
              <FI label="Occupation"          value={form.motherOccupation} onChange={fc("motherOccupation")} />
              <FI label="Phone"               value={form.motherPhone}      onChange={fc("motherPhone")} />
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Primary Contact</p></div>
              <FI label="Primary Phone" value={form.primaryPhone} onChange={fc("primaryPhone")} required />
              <FI label="Primary Email" value={form.primaryEmail} onChange={fc("primaryEmail")} type="email" required />
            </div>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <div style={s.grid}>
              <div style={{ gridColumn: "1/-1" }}><p style={s.sectionLabel}>Address Information</p></div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={s.label}>Street Address</label>
                <textarea style={{ ...s.input, minHeight: 80, resize: "vertical" }} value={form.address} onChange={fc("address")} />
              </div>
              <FI label="City"    value={form.city}    onChange={fc("city")} required />
              <FI label="State"   value={form.state}   onChange={fc("state")} required />
              <FI label="Pincode" value={form.pincode} onChange={fc("pincode")} required />
            </div>
          )}

          {/* Step 3: Documents */}
          {step === 3 && (
            <div>
              <p style={s.sectionLabel}>Documents to Submit</p>
              <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 20px", lineHeight: 1.6 }}>Please check all documents you will be submitting with your application.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {DOCS.map(doc => (
                  <label key={doc} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", background: form.documentsSubmitted.includes(doc) ? "rgba(200,169,110,0.05)" : "#0a0a0f", border: `1px solid ${form.documentsSubmitted.includes(doc) ? "#c8a96e" : "#1a2540"}`, cursor: "pointer" }}>
                    <input type="checkbox" checked={form.documentsSubmitted.includes(doc)} onChange={() => toggleDoc(doc)} style={{ width: 16, height: 16, accentColor: "#c8a96e" }} />
                    <span style={{ color: form.documentsSubmitted.includes(doc) ? "#e8dcc8" : "#6b7fa3", fontSize: 13 }}>{doc}</span>
                  </label>
                ))}
              </div>
              <div style={{ marginTop: 24, padding: "16px", background: "rgba(200,169,110,0.04)", border: "1px solid rgba(200,169,110,0.2)" }}>
                <p style={{ color: "#c8a96e", fontSize: 11, letterSpacing: 1, margin: "0 0 8px" }}>Declaration</p>
                <p style={{ color: "#6b7fa3", fontSize: 12, lineHeight: 1.7, margin: 0 }}>
                  I hereby declare that all the information provided in this application is true and correct to the best of my knowledge. I understand that any false information may result in rejection of the application.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={s.formFooter}>
          {step > 0 && (
            <button style={s.prevBtn} onClick={() => setStep(s => s - 1)}>← Previous</button>
          )}
          <div style={{ flex: 1 }} />
          {step < STEPS.length - 1 ? (
            <button style={s.nextBtn} onClick={() => setStep(s => s + 1)}>Next →</button>
          ) : (
            <button style={s.submitBtn} onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Application →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const FI = ({ label, value, onChange, type = "text", required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}{required && <span style={{ color: "#f87171" }}> *</span>}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}{required && <span style={{ color: "#f87171" }}> *</span>}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
      value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o || "Select..."}</option>)}
    </select>
  </div>
);

const s = {
  page: { fontFamily: "'Georgia',serif", color: "#e8dcc8", background: "#0a0a0f", minHeight: "100vh", padding: "40px 20px" },
  formCard: { background: "#0d1117", border: "1px solid #1a2540", maxWidth: 780, margin: "0 auto" },
  formHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 32px", borderBottom: "1px solid #1a2540" },
  progress: { display: "flex", padding: "28px 32px 20px", alignItems: "flex-start" },
  errBox: { margin: "0 32px", padding: "12px 16px", background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)", color: "#f87171", fontSize: 13 },
  formBody: { padding: "20px 32px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  sectionLabel: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "8px 0 4px", borderBottom: "1px solid #1a2540", paddingBottom: 8 },
  label: { fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 6 },
  input: { background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" },
  formFooter: { display: "flex", alignItems: "center", padding: "20px 32px", borderTop: "1px solid #1a2540", gap: 12 },
  prevBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  nextBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  submitBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  successWrap: { minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Georgia',serif" },
  successCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "48px", maxWidth: 500, width: "100%", textAlign: "center" },
  successIcon: { width: 60, height: 60, borderRadius: "50%", background: "rgba(16,185,129,0.1)", border: "2px solid #34d399", display: "flex", alignItems: "center", justifyContent: "center", color: "#34d399", fontSize: 24, margin: "0 auto 20px" },
  successMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 8px" },
  successTitle: { color: "#e8dcc8", fontSize: 24, fontWeight: 400, margin: "0 0 24px" },
  appNumBox: { background: "#080c14", border: "1px solid #1a2540", padding: "20px", margin: "0 0 24px" },
};