import { useState, useEffect, useCallback } from "react";
import { examService } from "../services/examFeeServices";
import { studentService } from "../services/apiServices";

const EMPTY_EXAM = {
  examName: "", examType: "MID_TERM", className: "", section: "",
  grade: "", subjectName: "", examDate: "", startTime: "09:00",
  endTime: "12:00", totalMarks: 100, passingMarks: 35,
  academicYear: "2025-2026", status: "SCHEDULED", description: "",
};

const STATUS_COLORS = {
  SCHEDULED: { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
  ONGOING:   { bg: "rgba(200,169,110,0.1)", color: "#c8a96e", border: "rgba(200,169,110,0.3)" },
  COMPLETED: { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)" },
  CANCELLED: { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"  },
};

const GRADE_COLORS = {
  "A+": "#34d399", "A": "#6ee7b7", "B+": "#c8a96e", "B": "#fbbf24",
  "C": "#f59e0b", "D": "#f97316", "F": "#f87171",
};

export default function Exams() {
  const [exams, setExams]       = useState([]);
  const [stats, setStats]       = useState({});
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("list"); // list | marks | analytics | report
  const [search, setSearch]     = useState("");
  const [filterStatus, setFilterStatus]   = useState("");
  const [filterType, setFilterType]       = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState(EMPTY_EXAM);
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  // Marks state
  const [selectedExam, setSelectedExam]   = useState("");
  const [examMarks, setExamMarks]         = useState([]);
  const [marksMap, setMarksMap]           = useState({}); // studentId -> {marksObtained, remarks}
  const [analytics, setAnalytics]         = useState(null);
  const [analyticsExam, setAnalyticsExam] = useState("");

  // Report state
  const [reportStudentId, setReportStudentId] = useState("");
  const [reportAcYear, setReportAcYear]       = useState("2025-2026");
  const [reportData, setReportData]           = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [e, st, stu] = await Promise.all([
        examService.getAll({ search, status: filterStatus, examType: filterType }),
        examService.getStats(),
        studentService.getAll(),
      ]);
      setExams(e); setStats(st); setStudents(stu);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [search, filterStatus, filterType]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const openAdd  = () => { setForm(EMPTY_EXAM); setEditItem(null); setFormError(""); setShowForm(true); };
  const openEdit = (ex) => {
    setForm({ ...ex, grade: ex.grade?.toString(), totalMarks: ex.totalMarks?.toString(), passingMarks: ex.passingMarks?.toString(), examDate: ex.examDate || "" });
    setEditItem(ex); setFormError(""); setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0, totalMarks: parseInt(form.totalMarks) || 100, passingMarks: parseInt(form.passingMarks) || 35 };
      if (editItem) await examService.update(editItem.id, payload);
      else await examService.create(payload);
      showToast(editItem ? "Exam updated!" : "Exam created!"); setShowForm(false); load();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await examService.delete(deleteId); showToast("Exam deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  // Load students for selected exam's class
  const loadExamMarks = async (examId) => {
    const exam = exams.find(e => e.id === examId);
    if (!exam) return;
    const existing = await examService.getMarksByExam(examId);
    const map = {};
    existing.forEach(m => { map[m.studentId] = { marksObtained: m.marksObtained, remarks: m.remarks || "", markId: m.id }; });
    const classStudents = students.filter(s => s.className === exam.className);
    classStudents.forEach(s => { if (!map[s.id]) map[s.id] = { marksObtained: "", remarks: "", markId: null }; });
    setMarksMap(map);
    setExamMarks(classStudents);
  };

  useEffect(() => { if (selectedExam && tab === "marks") loadExamMarks(selectedExam); }, [selectedExam, tab]);

  const saveMark = async (studentId) => {
    const student = students.find(s => s.id === studentId);
    const entry = marksMap[studentId];
    if (entry.marksObtained === "" || entry.marksObtained === undefined) { showToast("Enter marks first", "error"); return; }
    try {
      if (entry.markId) {
        await examService.updateMark(entry.markId, { marksObtained: parseFloat(entry.marksObtained), remarks: entry.remarks });
      } else {
        await examService.addMark(selectedExam, {
          studentId, studentName: `${student.firstName} ${student.lastName}`,
          studentRollId: student.studentId, marksObtained: parseFloat(entry.marksObtained), remarks: entry.remarks,
        });
      }
      showToast(`Marks saved for ${student.firstName}`);
      loadExamMarks(selectedExam);
    } catch (err) { showToast(err.message, "error"); }
  };

  const loadAnalytics = async (examId) => {
    try { const data = await examService.getAnalytics(examId); setAnalytics(data); }
    catch (err) { showToast(err.message, "error"); }
  };

  const loadReport = async () => {
    if (!reportStudentId) { showToast("Select a student", "error"); return; }
    try { const data = await examService.getReportCard(reportStudentId, reportAcYear); setReportData(data); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Exams & Marks</h1>
        </div>
        {tab === "list" && <button style={s.addBtn} onClick={openAdd}>+ Create Exam</button>}
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total",     value: stats.total     ?? "—", color: "#e8dcc8" },
          { label: "Scheduled", value: stats.scheduled ?? "—", color: "#6b7fa3" },
          { label: "Ongoing",   value: stats.ongoing   ?? "—", color: "#c8a96e" },
          { label: "Completed", value: stats.completed ?? "—", color: "#34d399" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {[
          { key: "list",      label: "▣ Exams" },
          { key: "marks",     label: "◈ Enter Marks" },
          { key: "analytics", label: "◎ Analytics" },
          { key: "report",    label: "◉ Report Card" },
        ].map(t => (
          <button key={t.key} style={{ ...s.tabBtn, ...(tab === t.key ? s.tabActive : {}) }} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {/* ── LIST TAB ─────────────────────────────────────────────────────────── */}
      {tab === "list" && (
        <>
          <div style={s.filters}>
            <div style={s.searchWrap}>
              <span style={s.searchIcon}>⌕</span>
              <input style={s.searchInput} placeholder="Search exams..." value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>}
            </div>
            <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {["SCHEDULED","ONGOING","COMPLETED","CANCELLED"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select style={s.filter} value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Types</option>
              {["UNIT_TEST","MID_TERM","FINAL","QUARTERLY"].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div style={s.tableWrap}>
            {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
            : exams.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No exams found</p></div>
            : (
              <table style={s.table}>
                <thead>
                  <tr style={s.thead}>
                    {["Code","Exam Name","Type","Class","Subject","Date","Marks","Status","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {exams.map((ex, i) => {
                    const sc = STATUS_COLORS[ex.status] || STATUS_COLORS.SCHEDULED;
                    return (
                      <tr key={ex.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                        <td style={s.td}><span style={s.idBadge}>{ex.examCode}</span></td>
                        <td style={s.td}><span style={s.boldTxt}>{ex.examName}</span></td>
                        <td style={s.td}><span style={s.typeBadge}>{ex.examType?.replace("_"," ")}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{ex.className}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{ex.subjectName || "—"}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{ex.examDate || "—"}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{ex.passingMarks}/{ex.totalMarks}</span></td>
                        <td style={s.td}><span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{ex.status}</span></td>
                        <td style={s.td}>
                          <div style={s.actions}>
                            <button style={s.editBtn} onClick={() => openEdit(ex)}>Edit</button>
                            <button style={s.markBtn} onClick={() => { setSelectedExam(ex.id); setTab("marks"); }}>Marks</button>
                            <button style={s.delBtn} onClick={() => setDeleteId(ex.id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div style={s.footer}><span style={s.footerTxt}>Showing {exams.length} exams</span></div>
        </>
      )}

      {/* ── MARKS TAB ────────────────────────────────────────────────────────── */}
      {tab === "marks" && (
        <div>
          <div style={s.controls}>
            <div style={s.controlGroup}>
              <label style={s.label}>Select Exam</label>
              <select style={s.select} value={selectedExam} onChange={e => setSelectedExam(e.target.value)}>
                <option value="">Choose an exam...</option>
                {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.examName} — {ex.className} ({ex.subjectName})</option>)}
              </select>
            </div>
          </div>
          {selectedExam && examMarks.length > 0 && (
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr style={s.thead}>
                    {["#","Roll ID","Student","Marks Obtained","Remarks","Result","Action"].map(h => <th key={h} style={s.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {examMarks.map((student, i) => {
                    const entry = marksMap[student.id] || {};
                    const exam = exams.find(e => e.id === selectedExam);
                    const pct = exam ? (parseFloat(entry.marksObtained || 0) / exam.totalMarks) * 100 : 0;
                    const pass = exam && parseFloat(entry.marksObtained || 0) >= exam.passingMarks;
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
                          <input type="number" min="0" max={exam?.totalMarks}
                            style={s.marksInput}
                            value={entry.marksObtained}
                            onChange={e => setMarksMap(prev => ({ ...prev, [student.id]: { ...prev[student.id], marksObtained: e.target.value } }))}
                            placeholder={`/ ${exam?.totalMarks}`}
                          />
                        </td>
                        <td style={s.td}>
                          <input type="text" style={s.remarksInput} placeholder="remarks..."
                            value={entry.remarks || ""}
                            onChange={e => setMarksMap(prev => ({ ...prev, [student.id]: { ...prev[student.id], remarks: e.target.value } }))}
                          />
                        </td>
                        <td style={s.td}>
                          {entry.marksObtained !== "" && entry.marksObtained !== undefined ? (
                            <span style={{ color: pass ? "#34d399" : "#f87171", fontSize: 12, letterSpacing: 1 }}>
                              {pass ? "PASS" : "FAIL"} ({pct.toFixed(0)}%)
                            </span>
                          ) : <span style={{ color: "#2a3a5a", fontSize: 12 }}>—</span>}
                        </td>
                        <td style={s.td}>
                          <button style={s.saveMarkBtn} onClick={() => saveMark(student.id)}>
                            {entry.markId ? "Update" : "Save"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!selectedExam && <div style={s.empty}><p style={{ fontSize: 40, color: "#1a2540", margin: "0 0 16px" }}>◈</p><p style={s.emptyTxt}>Select an exam to enter marks</p></div>}
        </div>
      )}

      {/* ── ANALYTICS TAB ────────────────────────────────────────────────────── */}
      {tab === "analytics" && (
        <div>
          <div style={s.controls}>
            <div style={s.controlGroup}>
              <label style={s.label}>Select Exam</label>
              <select style={s.select} value={analyticsExam} onChange={e => { setAnalyticsExam(e.target.value); setAnalytics(null); loadAnalytics(e.target.value); }}>
                <option value="">Choose an exam...</option>
                {exams.filter(ex => ex.status === "COMPLETED").map(ex => (
                  <option key={ex.id} value={ex.id}>{ex.examName} — {ex.className}</option>
                ))}
              </select>
            </div>
          </div>
          {analytics && (
            <div>
              {/* Summary Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 24 }}>
                {[
                  { label: "Total Students", value: analytics.totalStudents, color: "#e8dcc8" },
                  { label: "Pass Rate",       value: `${analytics.passRate}%`, color: "#34d399" },
                  { label: "Average",         value: analytics.average,        color: "#c8a96e" },
                  { label: "Highest",         value: analytics.highest,        color: "#6ee7b7" },
                  { label: "Lowest",          value: analytics.lowest,         color: "#f87171" },
                ].map(c => (
                  <div key={c.label} style={s.statCard}>
                    <span style={{ fontSize: 26, color: c.color }}>{c.value}</span>
                    <span style={s.statLbl}>{c.label}</span>
                  </div>
                ))}
              </div>
              {/* Grade Distribution */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={s.analyticsBox}>
                  <p style={s.analyticsTitle}>Grade Distribution</p>
                  {Object.entries(analytics.gradeDistribution || {}).map(([grade, count]) => (
                    <div key={grade} style={s.barRow}>
                      <span style={{ ...s.barLabel, color: GRADE_COLORS[grade] || "#e8dcc8" }}>{grade}</span>
                      <div style={s.barTrack}>
                        <div style={{ ...s.barFill, width: `${(count / analytics.totalStudents) * 100}%`, background: GRADE_COLORS[grade] || "#c8a96e" }} />
                      </div>
                      <span style={s.barCount}>{count}</span>
                    </div>
                  ))}
                </div>
                <div style={s.analyticsBox}>
                  <p style={s.analyticsTitle}>Marks Range</p>
                  {Object.entries(analytics.rangeDistribution || {}).map(([range, count]) => (
                    <div key={range} style={s.barRow}>
                      <span style={s.barLabel}>{range}%</span>
                      <div style={s.barTrack}>
                        <div style={{ ...s.barFill, width: `${analytics.totalStudents > 0 ? (count / analytics.totalStudents) * 100 : 0}%`, background: "#c8a96e" }} />
                      </div>
                      <span style={s.barCount}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {!analyticsExam && <div style={s.empty}><p style={{ fontSize: 40, color: "#1a2540", margin: "0 0 16px" }}>◎</p><p style={s.emptyTxt}>Select a completed exam to view analytics</p></div>}
        </div>
      )}

      {/* ── REPORT CARD TAB ──────────────────────────────────────────────────── */}
      {tab === "report" && (
        <div>
          <div style={s.controls}>
            <div style={s.controlGroup}>
              <label style={s.label}>Select Student</label>
              <select style={s.select} value={reportStudentId} onChange={e => setReportStudentId(e.target.value)}>
                <option value="">Choose a student...</option>
                {students.map(st => <option key={st.id} value={st.id}>{st.firstName} {st.lastName} ({st.studentId})</option>)}
              </select>
            </div>
            <div style={s.controlGroup}>
              <label style={s.label}>Academic Year</label>
              <input style={s.dateInput} value={reportAcYear} onChange={e => setReportAcYear(e.target.value)} placeholder="2025-2026" />
            </div>
            <button style={s.reportBtn} onClick={loadReport}>Generate Report Card</button>
          </div>

          {reportData && reportData.marks?.length > 0 && (
            <div style={s.reportCard}>
              {/* Header */}
              <div style={s.rcHeader}>
                <div>
                  <p style={s.rcMeta}>REPORT CARD — {reportData.academicYear}</p>
                  <h2 style={s.rcName}>{reportData.studentName}</h2>
                  <p style={s.rcSub}>{reportData.className} &nbsp;·&nbsp; Roll: {reportData.studentRollId}</p>
                </div>
                <div style={s.rcOverall}>
                  <span style={{ ...s.rcGrade, color: GRADE_COLORS[reportData.overallGrade] || "#e8dcc8" }}>{reportData.overallGrade}</span>
                  <span style={s.rcPct}>{reportData.overallPercentage}%</span>
                  <span style={{ color: reportData.overallResult === "PASS" ? "#34d399" : "#f87171", fontSize: 11, letterSpacing: 2 }}>
                    {reportData.overallResult}
                  </span>
                </div>
              </div>
              {/* Summary */}
              <div style={s.rcStats}>
                {[
                  { label: "Total Exams", value: reportData.totalExams, color: "#e8dcc8" },
                  { label: "Passed",      value: reportData.passed,     color: "#34d399" },
                  { label: "Failed",      value: reportData.failed,     color: "#f87171" },
                  { label: "Total Marks", value: `${reportData.totalObtained}/${reportData.totalMax}`, color: "#c8a96e" },
                ].map(it => (
                  <div key={it.label} style={s.rcStat}>
                    <span style={{ fontSize: 22, color: it.color }}>{it.value}</span>
                    <span style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" }}>{it.label}</span>
                  </div>
                ))}
              </div>
              {/* Marks Table */}
              <div style={{ border: "1px solid #1a2540", marginTop: 24 }}>
                <table style={s.table}>
                  <thead>
                    <tr style={s.thead}>
                      {["Exam","Type","Subject","Marks","Percentage","Grade","Result"].map(h => <th key={h} style={s.th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.marks.map((m, i) => (
                      <tr key={m.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                        <td style={s.td}><span style={s.boldTxt}>{m.examName}</span></td>
                        <td style={s.td}><span style={s.typeBadge}>{m.examType?.replace("_"," ")}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{m.subjectName}</span></td>
                        <td style={s.td}><span style={s.boldTxt}>{m.marksObtained}/{m.totalMarks}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{m.percentage}%</span></td>
                        <td style={s.td}><span style={{ color: GRADE_COLORS[m.letterGrade], fontWeight: 700, fontSize: 14 }}>{m.letterGrade}</span></td>
                        <td style={s.td}><span style={{ color: m.result === "PASS" ? "#34d399" : "#f87171", fontSize: 11, letterSpacing: 1 }}>{m.result}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {!reportStudentId && <div style={s.empty}><p style={{ fontSize: 40, color: "#1a2540", margin: "0 0 16px" }}>◉</p><p style={s.emptyTxt}>Select a student to generate report card</p></div>}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{editItem ? "EDITING" : "NEW EXAM"}</p>
                <h2 style={s.modalTitle}>{editItem ? "Update Exam" : "Create Exam"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
                <FI label="Exam Name" value={form.examName} onChange={fc("examName")} required />
                <SI label="Exam Type" value={form.examType} onChange={fc("examType")} opts={["UNIT_TEST","MID_TERM","FINAL","QUARTERLY"]} />
                <FI label="Class Name" value={form.className} onChange={fc("className")} required />
                <FI label="Section" value={form.section} onChange={fc("section")} />
                <FI label="Grade" type="number" value={form.grade} onChange={fc("grade")} />
                <FI label="Subject Name" value={form.subjectName} onChange={fc("subjectName")} />
                <FI label="Exam Date" type="date" value={form.examDate} onChange={fc("examDate")} />
                <FI label="Start Time" type="time" value={form.startTime} onChange={fc("startTime")} />
                <FI label="End Time" type="time" value={form.endTime} onChange={fc("endTime")} />
                <FI label="Total Marks" type="number" value={form.totalMarks} onChange={fc("totalMarks")} />
                <FI label="Passing Marks" type="number" value={form.passingMarks} onChange={fc("passingMarks")} />
                <FI label="Academic Year" value={form.academicYear} onChange={fc("academicYear")} />
                <SI label="Status" value={form.status} onChange={fc("status")} opts={["SCHEDULED","ONGOING","COMPLETED","CANCELLED"]} />
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update" : "Create Exam"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px 0" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px 0" }}>Delete Exam?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px 0" }}>All associated marks will also be deleted.</p>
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
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }}
      value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o.replace("_"," ")}</option>)}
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
  tabs: { display: "flex", borderBottom: "1px solid #1a2540", marginBottom: 28 },
  tabBtn: { background: "transparent", border: "none", borderBottom: "2px solid transparent", color: "#4a5568", padding: "12px 24px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", marginBottom: -1 },
  tabActive: { color: "#c8a96e", borderBottomColor: "#c8a96e" },
  filters: { display: "flex", gap: 12, marginBottom: 20, alignItems: "center" },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", background: "#0d1117", border: "1px solid #1a2540" },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia', serif" },
  clearBtn: { background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px", fontSize: 14 },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif", cursor: "pointer", outline: "none" },
  controls: { display: "flex", gap: 16, marginBottom: 24, alignItems: "flex-end", flexWrap: "wrap" },
  controlGroup: { display: "flex", flexDirection: "column", gap: 8, minWidth: 280 },
  label: { fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  select: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", cursor: "pointer" },
  dateInput: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "11px 14px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" },
  reportBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", alignSelf: "flex-end" },
  tableWrap: { border: "1px solid #1a2540", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "12px 16px", verticalAlign: "middle" },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  boldTxt: { color: "#e8dcc8", fontSize: 14 },
  greyTxt: { color: "#6b7fa3", fontSize: 13 },
  typeBadge: { fontSize: 10, color: "#6b7fa3", letterSpacing: 1, textTransform: "uppercase" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  actions: { display: "flex", gap: 6 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  markBtn: { background: "rgba(107,127,163,0.1)", border: "1px solid rgba(107,127,163,0.3)", color: "#6b7fa3", padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  footer: { padding: "12px 16px", borderTop: "1px solid #1a2540", background: "#080c14" },
  footerTxt: { color: "#4a5568", fontSize: 11, letterSpacing: 1 },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16, margin: "0 0 8px 0" },
  numTxt: { color: "#2a3a5a", fontSize: 12 },
  nameCell: { display: "flex", alignItems: "center", gap: 10 },
  avatar: { width: 28, height: 28, background: "#0d1929", border: "1px solid #1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#c8a96e", fontWeight: 700, flexShrink: 0 },
  nameTxt: { color: "#e8dcc8", fontSize: 13 },
  marksInput: { background: "#080c14", border: "1px solid #1a2540", color: "#e8dcc8", padding: "8px 12px", fontSize: 14, fontFamily: "'Georgia', serif", outline: "none", width: 90, textAlign: "center" },
  remarksInput: { background: "#080c14", border: "1px solid #1a2540", color: "#6b7fa3", padding: "8px 12px", fontSize: 12, fontFamily: "'Georgia', serif", outline: "none", width: 140 },
  saveMarkBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  analyticsBox: { background: "#0d1117", border: "1px solid #1a2540", padding: "24px" },
  analyticsTitle: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 20px 0" },
  barRow: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 },
  barLabel: { width: 32, fontSize: 12, color: "#6b7fa3", textAlign: "right", flexShrink: 0 },
  barTrack: { flex: 1, height: 6, background: "#1a2540", borderRadius: 0 },
  barFill: { height: "100%", transition: "width 0.5s ease" },
  barCount: { width: 24, fontSize: 12, color: "#4a5568", textAlign: "right", flexShrink: 0 },
  reportCard: { background: "#0d1117", border: "1px solid #1a2540" },
  rcHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px", borderBottom: "1px solid #1a2540" },
  rcMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 8px 0" },
  rcName: { color: "#e8dcc8", fontSize: 26, fontWeight: 400, margin: "0 0 6px 0" },
  rcSub: { color: "#4a5568", fontSize: 13, margin: 0 },
  rcOverall: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4 },
  rcGrade: { fontSize: 52, fontWeight: 400, lineHeight: 1 },
  rcPct: { fontSize: 16, color: "#6b7fa3" },
  rcStats: { display: "flex", gap: 0, borderBottom: "1px solid #1a2540" },
  rcStat: { flex: 1, display: "flex", flexDirection: "column", gap: 4, alignItems: "center", padding: "20px", borderRight: "1px solid #1a2540" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 700, maxHeight: "90vh", overflowY: "auto" },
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
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};