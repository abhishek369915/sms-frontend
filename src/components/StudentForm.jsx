import { useState, useEffect } from "react";

const EMPTY_FORM = {
  firstName: "", lastName: "", email: "", phone: "",
  dateOfBirth: "", gender: "", address: "", className: "",
  section: "", grade: "", parentName: "", parentPhone: "",
  parentEmail: "", bloodGroup: "", status: "ACTIVE",
};

export default function StudentForm({ student, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isEdit = !!student;

  useEffect(() => {
    if (student) {
      setForm({
        ...EMPTY_FORM,
        ...student,
        dateOfBirth: student.dateOfBirth || "",
        grade: student.grade?.toString() || "",
      });
    }
  }, [student]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSave({ ...form, grade: parseInt(form.grade) });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.modalHeader}>
          <div>
            <p style={s.modalMeta}>{isEdit ? "EDITING RECORD" : "NEW ENROLLMENT"}</p>
            <h2 style={s.modalTitle}>{isEdit ? "Update Student" : "Add Student"}</h2>
          </div>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        {error && <div style={s.errorBox}>⚠ {error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.section}>
            <p style={s.sectionTitle}>Personal Information</p>
            <div style={s.grid2}>
              <Field label="First Name" name="firstName" value={form.firstName} onChange={handleChange} required />
              <Field label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} required />
              <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
              <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} />
              <Field label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
              <SelectField label="Gender" name="gender" value={form.gender} onChange={handleChange}
                options={["MALE", "FEMALE", "OTHER"]} />
              <SelectField label="Blood Group" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}
                options={["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]} />
              <SelectField label="Status" name="status" value={form.status} onChange={handleChange}
                options={["ACTIVE", "INACTIVE", "GRADUATED", "SUSPENDED"]} />
            </div>
            <Field label="Address" name="address" value={form.address} onChange={handleChange} fullWidth />
          </div>

          <div style={s.section}>
            <p style={s.sectionTitle}>Academic Information</p>
            <div style={s.grid3}>
              <Field label="Class Name" name="className" value={form.className} onChange={handleChange} required />
              <Field label="Section" name="section" value={form.section} onChange={handleChange} />
              <Field label="Grade" name="grade" type="number" value={form.grade} onChange={handleChange} required min="1" max="12" />
            </div>
          </div>

          <div style={s.section}>
            <p style={s.sectionTitle}>Parent / Guardian</p>
            <div style={s.grid3}>
              <Field label="Parent Name" name="parentName" value={form.parentName} onChange={handleChange} />
              <Field label="Parent Phone" name="parentPhone" value={form.parentPhone} onChange={handleChange} />
              <Field label="Parent Email" name="parentEmail" type="email" value={form.parentEmail} onChange={handleChange} />
            </div>
          </div>

          <div style={s.modalFooter}>
            <button type="button" style={s.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={s.saveBtn} disabled={loading}>
              {loading ? "Saving..." : isEdit ? "Update Student" : "Enroll Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required, fullWidth, min, max }) {
  return (
    <div style={{ ...s.fieldGroup, ...(fullWidth ? { gridColumn: "1 / -1" } : {}) }}>
      <label style={s.label}>{label}</label>
      <input
        style={s.input}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
      />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div style={s.fieldGroup}>
      <label style={s.label}>{label}</label>
      <select style={{ ...s.input, cursor: "pointer" }} name={name} value={value} onChange={onChange}>
        <option value="">Select...</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

const s = {
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: 20,
  },
  modal: {
    background: "#0d1117", border: "1px solid #1a2540",
    width: "100%", maxWidth: 760, maxHeight: "90vh",
    overflowY: "auto", fontFamily: "'Georgia', serif",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    padding: "28px 32px 20px", borderBottom: "1px solid #1a2540",
  },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: {
    background: "none", border: "1px solid #1a2540", color: "#6b7fa3",
    width: 32, height: 32, cursor: "pointer", fontSize: 14, padding: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  errorBox: {
    margin: "0 32px", padding: "12px 16px",
    background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)",
    color: "#f87171", fontSize: 13,
  },
  form: { padding: "0 32px 32px" },
  section: { marginTop: 28 },
  sectionTitle: {
    color: "#c8a96e", fontSize: 10, letterSpacing: 3,
    textTransform: "uppercase", margin: "0 0 16px 0",
    paddingBottom: 8, borderBottom: "1px solid #1a2540",
  },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  input: {
    background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8",
    padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif",
    outline: "none", width: "100%", boxSizing: "border-box",
  },
  modalFooter: {
    display: "flex", gap: 12, justifyContent: "flex-end",
    marginTop: 32, paddingTop: 24, borderTop: "1px solid #1a2540",
  },
  cancelBtn: {
    background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3",
    padding: "12px 24px", fontSize: 11, letterSpacing: 2,
    textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif",
  },
  saveBtn: {
    background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none",
    color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700,
    letterSpacing: 2, textTransform: "uppercase", cursor: "pointer",
    fontFamily: "'Georgia', serif",
  },
};