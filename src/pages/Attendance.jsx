import { useState, useEffect } from "react";
import { attendanceService, classService, studentService as sService } from "../services/apiServices";

const studentService = {
  getAll: async () => {
    const token = localStorage.getItem("sms_token");
    const res = await fetch("http://localhost:8090/api/students", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};

const STATUS_COLORS = {
  PRESENT: { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)"  },
  ABSENT:  { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"   },
  LATE:    { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  EXCUSED: { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
};

export default function Attendance() {
  const [tab, setTab]           = useState("mark");   // mark | report
  const [classes, setClasses]   = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate]   = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance]       = useState({}); // studentId -> status
  const [existingRecords, setExistingRecords] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [toast, setToast]       = useState(null);
  const [saving, setSaving]     = useState(false);

  // Report state
  const [reportStudent, setReportStudent] = useState("");
  const [reportFrom, setReportFrom]       = useState("");
  const [reportTo, setReportTo]           = useState("");
  const [report, setReport]               = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    Promise.all([classService.getAll(), studentService.getAll()])
      .then(([cls, stu]) => { setClasses(cls); setStudents(stu); })
      .catch(e => showToast(e.message, "error"));
  }, []);

  // Load students for selected class and fetch existing attendance
  useEffect(() => {
    if (!selectedClass || !selectedDate) return;
    setLoading(true);
    attendanceService.getByClassAndDate(selectedClass, selectedDate)
      .then(records => {
        setExistingRecords(records);
        const map = {};
        records.forEach(r => { map[r.studentId] = r.status; });
        setAttendance(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedClass, selectedDate]);

  const classStudents = selectedClass
    ? students.filter(s => {
        const cls = classes.find(c => c.id === selectedClass);
        return cls ? s.className === cls.className : false;
      })
    : [];

  const setStatus = (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const map = {};
    classStudents.forEach(s => { map[s.id] = status; });
    setAttendance(map);
  };

  const handleSubmit = async () => {
    if (!selectedClass || !selectedDate) {
      showToast("Please select class and date", "error"); return;
    }
    const cls = classes.find(c => c.id === selectedClass);
    setSaving(true);
    try {
      const records = classStudents.map(s => ({
        studentId:    s.id,
        studentName:  `${s.firstName} ${s.lastName}`,
        studentRollId: s.studentId,
        classId:      selectedClass,
        className:    cls?.className || "",
        date:         selectedDate,
        status:       attendance[s.id] || "ABSENT",
        remarks:      "",
      }));
      await attendanceService.markBulk(records);
      showToast(`Attendance marked for ${records.length} students!`);
    } catch (e) { showToast(e.message, "error"); }
    finally { setSaving(false); }
  };

  const loadReport = async () => {
    if (!reportStudent || !reportFrom || !reportTo) {
      showToast("Please fill all report fields", "error"); return;
    }
    setReportLoading(true);
    try {
      const data = await attendanceService.getStudentReport(reportStudent, reportFrom, reportTo);
      setReport(data);
    } catch (e) { showToast(e.message, "error"); }
    finally { setReportLoading(false); }
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Attendance</h1>
        </div>
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {[{ key: "mark", label: "◈ Mark Attendance" }, { key: "report", label: "◉ Student Report" }].map(t => (
          <button key={t.key} style={{ ...s.tabBtn, ...(tab === t.key ? s.tabActive : {}) }} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "mark" ? (
        <div style={s.markPanel}>
          {/* Controls */}
          <div style={s.controls}>
            <div style={s.controlGroup}>
              <label style={s.label}>Select Class</label>
              <select style={s.select} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                <option value="">Choose a class...</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.className} — Sec {c.section}</option>)}
              </select>
            </div>
            <div style={s.controlGroup}>
              <label style={s.label}>Date</label>
              <input style={s.dateInput} type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
            </div>
          </div>

          {selectedClass && classStudents.length > 0 && (
            <>
              {/* Quick Mark Buttons */}
              <div style={s.quickMark}>
                <span style={s.quickLabel}>Mark All:</span>
                {["PRESENT", "ABSENT", "LATE", "EXCUSED"].map(st => {
                  const sc = STATUS_COLORS[st];
                  return (
                    <button key={st} style={{ ...s.quickBtn, background: sc.bg, color: sc.color, borderColor: sc.border }}
                      onClick={() => markAll(st)}>{st}</button>
                  );
                })}
              </div>

              {/* Student List */}
              <div style={s.tableWrap}>
                <table style={s.table}>
                  <thead>
                    <tr style={s.thead}>
                      {["#","Roll ID","Student Name","Status"].map(h => <th key={h} style={s.th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {classStudents.map((student, i) => {
                      const status = attendance[student.id] || "";
                      return (
                        <tr key={student.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                          <td style={s.td}><span style={s.numTxt}>{i + 1}</span></td>
                          <td style={s.td}><span style={s.idBadge}>{student.studentId}</span></td>
                          <td style={s.td}>
                            <div style={s.nameCell}>
                              <div style={s.avatar}>{student.firstName?.[0]}{student.lastName?.[0]}</div>
                              <span style={s.nameTxt}>{student.firstName} {student.lastName}</span>
                            </div>
                          </td>
                          <td style={s.td}>
                            <div style={s.statusBtns}>
                              {["PRESENT","ABSENT","LATE","EXCUSED"].map(st => {
                                const sc = STATUS_COLORS[st];
                                const active = status === st;
                                return (
                                  <button key={st} onClick={() => setStatus(student.id, st)}
                                    style={{ ...s.statusBtn, background: active ? sc.bg : "transparent", color: active ? sc.color : "#2a3a5a", borderColor: active ? sc.border : "#1a2540" }}>
                                    {st}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary Bar */}
              <div style={s.summaryBar}>
                <div style={s.summaryStats}>
                  {["PRESENT","ABSENT","LATE","EXCUSED"].map(st => {
                    const count = Object.values(attendance).filter(v => v === st).length;
                    const sc = STATUS_COLORS[st];
                    return (
                      <div key={st} style={s.summaryStat}>
                        <span style={{ color: sc.color, fontSize: 20, fontWeight: 400 }}>{count}</span>
                        <span style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase" }}>{st}</span>
                      </div>
                    );
                  })}
                  <div style={s.summaryStat}>
                    <span style={{ color: "#6b7fa3", fontSize: 20 }}>{classStudents.length - Object.keys(attendance).length}</span>
                    <span style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase" }}>UNMARKED</span>
                  </div>
                </div>
                <button style={s.submitBtn} onClick={handleSubmit} disabled={saving}>
                  {saving ? "◌ Saving..." : "Submit Attendance →"}
                </button>
              </div>
            </>
          )}

          {selectedClass && classStudents.length === 0 && !loading && (
            <div style={s.empty}>
              <p style={s.emptyTxt}>No students found for this class</p>
              <p style={s.emptyHint}>Make sure students are assigned to "{classes.find(c => c.id === selectedClass)?.className}"</p>
            </div>
          )}

          {!selectedClass && (
            <div style={s.empty}>
              <p style={{ fontSize: 40, color: "#1a2540", margin: "0 0 16px 0" }}>◈</p>
              <p style={s.emptyTxt}>Select a class to mark attendance</p>
            </div>
          )}
        </div>
      ) : (
        // ── Report Tab ──────────────────────────────────────────────────────────
        <div style={s.reportPanel}>
          <div style={s.controls}>
            <div style={s.controlGroup}>
              <label style={s.label}>Select Student</label>
              <select style={s.select} value={reportStudent} onChange={e => setReportStudent(e.target.value)}>
                <option value="">Choose a student...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentId})</option>)}
              </select>
            </div>
            <div style={s.controlGroup}>
              <label style={s.label}>From Date</label>
              <input style={s.dateInput} type="date" value={reportFrom} onChange={e => setReportFrom(e.target.value)} />
            </div>
            <div style={s.controlGroup}>
              <label style={s.label}>To Date</label>
              <input style={s.dateInput} type="date" value={reportTo} onChange={e => setReportTo(e.target.value)} />
            </div>
            <button style={s.reportBtn} onClick={loadReport} disabled={reportLoading}>
              {reportLoading ? "Loading..." : "Generate Report"}
            </button>
          </div>

          {report && (
            <div style={s.reportBox}>
              {/* Percentage Ring */}
              <div style={s.reportSummary}>
                <div style={s.percentBox}>
                  <span style={{ ...s.percentVal, color: report.percentage >= 75 ? "#34d399" : report.percentage >= 60 ? "#c8a96e" : "#f87171" }}>
                    {report.percentage}%
                  </span>
                  <span style={s.percentLabel}>Attendance</span>
                </div>
                <div style={s.reportGrid}>
                  {[
                    { label: "Total Days", value: report.totalDays, color: "#e8dcc8" },
                    { label: "Present",    value: report.present,   color: "#34d399" },
                    { label: "Absent",     value: report.absent,    color: "#f87171" },
                    { label: "Late",       value: report.late,      color: "#c8a96e" },
                    { label: "Excused",    value: report.excused,   color: "#6b7fa3" },
                  ].map(item => (
                    <div key={item.label} style={s.reportStat}>
                      <span style={{ color: item.color, fontSize: 24, fontWeight: 400 }}>{item.value}</span>
                      <span style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase" }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Records Table */}
              {report.records && report.records.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", marginBottom: 12 }}>Attendance Records</p>
                  <div style={{ border: "1px solid #1a2540", overflowX: "auto" }}>
                    <table style={s.table}>
                      <thead>
                        <tr style={s.thead}>
                          {["Date","Class","Status","Remarks","Marked By"].map(h => <th key={h} style={s.th}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {report.records.map((r, i) => {
                          const sc = STATUS_COLORS[r.status] || STATUS_COLORS.ABSENT;
                          return (
                            <tr key={r.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                              <td style={s.td}><span style={s.dateTxt}>{r.date}</span></td>
                              <td style={s.td}><span style={s.greyTxt}>{r.className}</span></td>
                              <td style={s.td}>
                                <span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{r.status}</span>
                              </td>
                              <td style={s.td}><span style={s.greyTxt}>{r.remarks || "—"}</span></td>
                              <td style={s.td}><span style={s.greyTxt}>{r.markedBy}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { fontFamily: "'Georgia', serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  tabs: { display: "flex", borderBottom: "1px solid #1a2540", marginBottom: 28 },
  tabBtn: { background: "transparent", border: "none", borderBottom: "2px solid transparent", color: "#4a5568", padding: "12px 24px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", marginBottom: -1 },
  tabActive: { color: "#c8a96e", borderBottomColor: "#c8a96e" },
  markPanel: {},
  controls: { display: "flex", gap: 16, marginBottom: 24, alignItems: "flex-end", flexWrap: "wrap" },
  controlGroup: { display: "flex", flexDirection: "column", gap: 8, minWidth: 200 },
  label: { fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  select: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", cursor: "pointer" },
  dateInput: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" },
  reportBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", alignSelf: "flex-end" },
  quickMark: { display: "flex", alignItems: "center", gap: 12, marginBottom: 16, padding: "12px 16px", background: "#0d1117", border: "1px solid #1a2540" },
  quickLabel: { color: "#4a5568", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", marginRight: 4 },
  quickBtn: { padding: "6px 14px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", border: "1px solid", fontFamily: "'Georgia', serif", background: "transparent" },
  tableWrap: { border: "1px solid #1a2540", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "12px 16px", verticalAlign: "middle" },
  numTxt: { color: "#2a3a5a", fontSize: 12 },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  nameCell: { display: "flex", alignItems: "center", gap: 12 },
  avatar: { width: 30, height: 30, background: "linear-gradient(135deg, #1a2540, #0d1929)", border: "1px solid #1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#c8a96e", fontWeight: 700, flexShrink: 0 },
  nameTxt: { color: "#e8dcc8", fontSize: 13 },
  statusBtns: { display: "flex", gap: 6, flexWrap: "wrap" },
  statusBtn: { padding: "5px 12px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", border: "1px solid", fontFamily: "'Georgia', serif", transition: "all 0.15s" },
  summaryBar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "#0d1117", border: "1px solid #1a2540", borderTop: "none", flexWrap: "wrap", gap: 16 },
  summaryStats: { display: "flex", gap: 28 },
  summaryStat: { display: "flex", flexDirection: "column", gap: 4, alignItems: "center" },
  submitBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "14px 28px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16, margin: "0 0 8px 0" },
  emptyHint: { color: "#2a3a5a", fontSize: 13 },
  reportPanel: {},
  reportBox: { marginTop: 8 },
  reportSummary: { display: "flex", gap: 32, alignItems: "center", padding: "28px", background: "#0d1117", border: "1px solid #1a2540" },
  percentBox: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "20px 32px", border: "1px solid #1a2540", flexShrink: 0 },
  percentVal: { fontSize: 48, fontWeight: 400 },
  percentLabel: { fontSize: 10, color: "#4a5568", letterSpacing: 3, textTransform: "uppercase" },
  reportGrid: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 20, flex: 1 },
  reportStat: { display: "flex", flexDirection: "column", gap: 4, alignItems: "center" },
  greyTxt: { color: "#6b7fa3", fontSize: 13 },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  dateTxt: { color: "#e8dcc8", fontSize: 13, fontFamily: "monospace" },
};