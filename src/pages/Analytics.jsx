import { useState, useEffect } from "react";
import { analyticsService } from "../services/analyticsService";

export default function Analytics() {
  const [summary,    setSummary]    = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [fees,       setFees]       = useState(null);
  const [exams,      setExams]      = useState(null);
  const [students,   setStudents]   = useState(null);
  const [library,    setLibrary]    = useState(null);
  const [quizzes,    setQuizzes]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [activeTab,  setActiveTab]  = useState("overview");

  useEffect(() => {
    Promise.all([
      analyticsService.getSummary(),
      analyticsService.getAttendance(),
      analyticsService.getFees(),
      analyticsService.getExams(),
      analyticsService.getStudents(),
      analyticsService.getLibrary(),
      analyticsService.getQuizzes(),
    ]).then(([s, a, f, e, st, l, q]) => {
      setSummary(s); setAttendance(a); setFees(f);
      setExams(e); setStudents(st); setLibrary(l); setQuizzes(q);
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400 }}>
      <p style={{ color: "#c8a96e", fontSize: 14, letterSpacing: 3 }}>◌ LOADING ANALYTICS...</p>
    </div>
  );

  const TABS = ["overview", "attendance", "fees", "exams", "students", "library", "quizzes"];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
          <h1 style={s.title}>Analytics Dashboard</h1>
        </div>
        <p style={s.dateStr}>
          {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {TABS.map(tab => (
          <button key={tab} style={{ ...s.tab, ...(activeTab === tab ? s.tabActive : {}) }}
            onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {activeTab === "overview" && summary && (
        <div>
          {/* KPI Cards */}
          <div style={s.kpiGrid}>
            {[
              { label: "Total Students",   value: summary.totalStudents,      icon: "◈", color: "#c8a96e",  sub: `${summary.activeStudents} active` },
              { label: "Total Teachers",   value: summary.totalTeachers,      icon: "◎", color: "#6b7fa3",  sub: "Staff members" },
              { label: "Classes",          value: summary.totalClasses,       icon: "▣", color: "#34d399",  sub: "All grades" },
              { label: "Present Today",    value: summary.presentToday,       icon: "◉", color: "#34d399",  sub: `of ${summary.attendanceToday} marked` },
              { label: "Fees Collected",   value: `₹${(summary.totalFeesPaid/1000).toFixed(1)}k`, icon: "₹", color: "#fbbf24", sub: `₹${(summary.totalFeesDue/1000).toFixed(1)}k due` },
              { label: "Books Issued",     value: summary.booksCurrentlyIssued, icon: "⊞", color: "#a78bfa", sub: `of ${summary.totalBooks} books` },
              { label: "Exams",            value: summary.totalExams,         icon: "✦", color: "#f87171",  sub: "All time" },
              { label: "Active Alerts",    value: summary.activeNotifications,icon: "◬", color: "#fb923c",  sub: "Notifications" },
            ].map(kpi => (
              <div key={kpi.label} style={s.kpiCard}>
                <div style={s.kpiTop}>
                  <span style={{ ...s.kpiIcon, color: kpi.color }}>{kpi.icon}</span>
                  <span style={{ ...s.kpiValue, color: kpi.color }}>{kpi.value}</span>
                </div>
                <p style={s.kpiLabel}>{kpi.label}</p>
                <p style={s.kpiSub}>{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Quick Charts Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginTop: 24 }}>
            {/* Attendance this week */}
            {attendance && (
              <div style={s.chartCard}>
                <p style={s.chartTitle}>Attendance — Last 7 Days</p>
                <div style={s.barChart}>
                  {(attendance.trend || []).map((d, i) => {
                    const maxVal = Math.max(...(attendance.trend || []).map(x => x.total || 1), 1);
                    const pct = d.total > 0 ? Math.round((d.present / d.total) * 100) : 0;
                    return (
                      <div key={i} style={s.barGroup}>
                        <div style={s.barWrap}>
                          <div style={{ ...s.bar, height: `${Math.max((d.present / maxVal) * 100, 2)}%`, background: "linear-gradient(180deg, #34d399, #059669)" }} title={`Present: ${d.present}`} />
                          <div style={{ ...s.bar, height: `${Math.max((d.absent / maxVal) * 100, 2)}%`, background: "linear-gradient(180deg, #f87171, #dc2626)" }} title={`Absent: ${d.absent}`} />
                        </div>
                        <span style={s.barLabel}>{d.date?.split(" ")[0]}</span>
                      </div>
                    );
                  })}
                </div>
                <div style={s.legendRow}>
                  <span style={s.legend}><span style={{ ...s.dot, background: "#34d399" }} />Present</span>
                  <span style={s.legend}><span style={{ ...s.dot, background: "#f87171" }} />Absent</span>
                </div>
              </div>
            )}

            {/* Fee collection donut */}
            {fees && (
              <div style={s.chartCard}>
                <p style={s.chartTitle}>Fee Collection</p>
                <DonutChart
                  paid={fees.totalPaid}
                  due={fees.totalDue}
                  rate={fees.collectionRate}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
                  <StatBox label="Collected" value={`₹${(fees.totalPaid/1000).toFixed(1)}k`} color="#34d399" />
                  <StatBox label="Due"       value={`₹${(fees.totalDue/1000).toFixed(1)}k`}  color="#f87171" />
                  <StatBox label="Paid"      value={fees.paidCount}    color="#c8a96e" />
                  <StatBox label="Overdue"   value={fees.overdueCount} color="#f87171" />
                </div>
              </div>
            )}

            {/* Student distribution */}
            {students && (
              <div style={s.chartCard}>
                <p style={s.chartTitle}>Students by Grade</p>
                <HorizontalBar data={students.byGrade} color="#c8a96e" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ATTENDANCE TAB ── */}
      {activeTab === "attendance" && attendance && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total Records"    value={attendance.totalRecords} color="#e8dcc8" />
            <BigStat label="Present"          value={attendance.totalPresent} color="#34d399" />
            <BigStat label="Absent"           value={attendance.totalAbsent}  color="#f87171" />
            <BigStat label="Late"             value={attendance.totalLate}    color="#fbbf24" />
            <BigStat label="Attendance Rate"  value={`${attendance.attendanceRate}%`} color="#c8a96e" />
          </div>
          <div style={s.chartCard}>
            <p style={s.chartTitle}>7-Day Attendance Trend</p>
            <div style={{ ...s.barChart, height: 200 }}>
              {(attendance.trend || []).map((d, i) => {
                const max = Math.max(...(attendance.trend || []).map(x => x.total || 1), 1);
                return (
                  <div key={i} style={{ ...s.barGroup, flex: 1 }}>
                    <div style={s.barWrap}>
                      <div style={{ ...s.bar, height: `${Math.max((d.present / max) * 100, 2)}%`, background: "linear-gradient(180deg,#34d399,#059669)" }} />
                      <div style={{ ...s.bar, height: `${Math.max((d.absent  / max) * 100, 2)}%`, background: "linear-gradient(180deg,#f87171,#dc2626)" }} />
                      <div style={{ ...s.bar, height: `${Math.max((d.late    / max) * 100, 2)}%`, background: "linear-gradient(180deg,#fbbf24,#d97706)" }} />
                    </div>
                    <span style={s.barLabel}>{d.date}</span>
                    <span style={{ ...s.barLabel, color: "#c8a96e", fontSize: 10 }}>
                      {d.total > 0 ? Math.round(d.present / d.total * 100) : 0}%
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={s.legendRow}>
              <span style={s.legend}><span style={{ ...s.dot, background: "#34d399" }} />Present</span>
              <span style={s.legend}><span style={{ ...s.dot, background: "#f87171" }} />Absent</span>
              <span style={s.legend}><span style={{ ...s.dot, background: "#fbbf24" }} />Late</span>
            </div>
          </div>
        </div>
      )}

      {/* ── FEES TAB ── */}
      {activeTab === "fees" && fees && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total Billed"     value={`₹${fees.totalBilled?.toLocaleString()}`} color="#e8dcc8" />
            <BigStat label="Collected"        value={`₹${fees.totalPaid?.toLocaleString()}`}   color="#34d399" />
            <BigStat label="Due"              value={`₹${fees.totalDue?.toLocaleString()}`}    color="#f87171" />
            <BigStat label="Collection Rate"  value={`${fees.collectionRate}%`}                color="#c8a96e" />
            <BigStat label="Overdue Records"  value={fees.overdueCount}                        color="#f87171" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Collection Rate</p>
              <DonutChart paid={fees.totalPaid} due={fees.totalDue} rate={fees.collectionRate} />
            </div>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Fees by Type</p>
              <HorizontalBar data={fees.byType} color="#c8a96e" format="currency" />
            </div>
          </div>
        </div>
      )}

      {/* ── EXAMS TAB ── */}
      {activeTab === "exams" && exams && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total Marks"   value={exams.totalMarks}      color="#e8dcc8" />
            <BigStat label="Passed"        value={exams.passed}           color="#34d399" />
            <BigStat label="Failed"        value={exams.failed}           color="#f87171" />
            <BigStat label="Pass Rate"     value={`${exams.passRate}%`}   color="#c8a96e" />
            <BigStat label="Avg Score"     value={`${exams.avgPercentage}%`} color="#a78bfa" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Grade Distribution</p>
              <HorizontalBar data={exams.gradeDistribution} color="#a78bfa" />
            </div>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Exams by Type</p>
              <HorizontalBar data={exams.examsByType} color="#c8a96e" />
            </div>
          </div>
        </div>
      )}

      {/* ── STUDENTS TAB ── */}
      {activeTab === "students" && students && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total"    value={students.total}   color="#e8dcc8" />
            <BigStat label="Active"   value={students.active}  color="#34d399" />
            <BigStat label="Inactive" value={students.inactive} color="#f87171" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Students by Grade</p>
              <HorizontalBar data={students.byGrade} color="#c8a96e" />
            </div>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Students by Gender</p>
              <HorizontalBar data={students.byGender} color="#6b7fa3" />
            </div>
          </div>
        </div>
      )}

      {/* ── LIBRARY TAB ── */}
      {activeTab === "library" && library && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total Books"  value={library.totalBooks}    color="#e8dcc8" />
            <BigStat label="Issued"       value={library.totalIssued}   color="#fbbf24" />
            <BigStat label="Returned"     value={library.totalReturned} color="#34d399" />
            <BigStat label="Overdue"      value={library.overdueBooks}  color="#f87171" />
            <BigStat label="Available"    value={library.availableBooks} color="#c8a96e" />
          </div>
          <div style={{ marginTop: 20 }}>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Books by Category</p>
              <HorizontalBar data={library.byCategory} color="#c8a96e" />
            </div>
          </div>
        </div>
      )}

      {/* ── QUIZZES TAB ── */}
      {activeTab === "quizzes" && quizzes && (
        <div>
          <div style={s.statRow}>
            <BigStat label="Total Quizzes"   value={quizzes.total}          color="#e8dcc8" />
            <BigStat label="Published"       value={quizzes.published}      color="#34d399" />
            <BigStat label="Total Attempts"  value={quizzes.totalAttempts}  color="#c8a96e" />
            <BigStat label="Passed"          value={quizzes.totalPassed}    color="#34d399" />
            <BigStat label="Pass Rate"       value={`${quizzes.passRate}%`} color="#a78bfa" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Pass vs Fail</p>
              <DonutChart paid={quizzes.totalPassed} due={quizzes.totalFailed} rate={quizzes.passRate} passLabel="Passed" dueLabel="Failed" />
            </div>
            <div style={s.chartCard}>
              <p style={s.chartTitle}>Quiz Status</p>
              <HorizontalBar data={{ Published: quizzes.published, Draft: quizzes.draft, Closed: quizzes.closed }} color="#6b7fa3" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Mini Components ────────────────────────────────────────────────────────────

function BigStat({ label, value, color }) {
  return (
    <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", flex: 1 }}>
      <div style={{ fontSize: 28, color, fontFamily: "'Georgia', serif" }}>{value ?? "—"}</div>
      <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: "#080c14", border: "1px solid #1a2540", padding: "12px 16px" }}>
      <div style={{ fontSize: 20, color, fontFamily: "'Georgia', serif" }}>{value ?? "—"}</div>
      <div style={{ fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function DonutChart({ paid = 0, due = 0, rate = 0, passLabel = "Collected", dueLabel = "Due" }) {
  const total = paid + due;
  const paidPct = total > 0 ? (paid / total) * 100 : 0;
  const r = 54, cx = 70, cy = 70;
  const circumference = 2 * Math.PI * r;
  const paidDash = (paidPct / 100) * circumference;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width="140" height="140" style={{ flexShrink: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1a2540" strokeWidth="14" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f87171" strokeWidth="14"
          strokeDasharray={circumference} strokeDashoffset={0} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#34d399" strokeWidth="14"
          strokeDasharray={`${paidDash} ${circumference - paidDash}`}
          strokeDashoffset={0} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`} />
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#c8a96e" fontSize="18" fontFamily="Georgia">{rate}%</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="#4a5568" fontSize="10" fontFamily="Georgia">rate</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#34d399" }} />
            <span style={{ fontSize: 11, color: "#6b7fa3" }}>{passLabel}</span>
          </div>
          <span style={{ fontSize: 16, color: "#34d399" }}>{typeof paid === "number" && paid > 1000 ? `₹${(paid/1000).toFixed(1)}k` : paid}</span>
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#f87171" }} />
            <span style={{ fontSize: 11, color: "#6b7fa3" }}>{dueLabel}</span>
          </div>
          <span style={{ fontSize: 16, color: "#f87171" }}>{typeof due === "number" && due > 1000 ? `₹${(due/1000).toFixed(1)}k` : due}</span>
        </div>
      </div>
    </div>
  );
}

function HorizontalBar({ data = {}, color = "#c8a96e", format }) {
  const entries = Object.entries(data);
  if (entries.length === 0) return <p style={{ color: "#4a5568", fontSize: 12, padding: "20px 0" }}>No data available</p>;
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
      {entries.sort((a, b) => b[1] - a[1]).map(([label, value]) => {
        const pct = (Number(value) / max) * 100;
        const display = format === "currency" ? `₹${Number(value).toLocaleString()}` : value;
        return (
          <div key={label}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: "#6b7fa3" }}>{label}</span>
              <span style={{ fontSize: 12, color }}>{display}</span>
            </div>
            <div style={{ height: 6, background: "#1a2540", borderRadius: 0 }}>
              <div style={{ height: "100%", width: `${pct}%`, background: color, transition: "width 0.6s ease" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

const s = {
  page: { fontFamily: "'Georgia', serif", color: "#e8dcc8" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  dateStr: { color: "#2a3a5a", fontSize: 12, margin: 0 },
  tabs: { display: "flex", gap: 0, borderBottom: "1px solid #1a2540", marginBottom: 28 },
  tab: { background: "transparent", border: "none", borderBottom: "2px solid transparent", color: "#4a5568", padding: "10px 20px", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", marginBottom: -1 },
  tabActive: { color: "#c8a96e", borderBottomColor: "#c8a96e" },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 },
  kpiCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px" },
  kpiTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 },
  kpiIcon: { fontSize: 20 },
  kpiValue: { fontSize: 28, fontWeight: 400 },
  kpiLabel: { color: "#6b7fa3", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 4px 0" },
  kpiSub: { color: "#2a3a5a", fontSize: 11, margin: 0 },
  chartCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px" },
  chartTitle: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 16px 0" },
  barChart: { display: "flex", alignItems: "flex-end", gap: 8, height: 120 },
  barGroup: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 },
  barWrap: { display: "flex", gap: 2, alignItems: "flex-end", height: "100%", width: "100%" },
  bar: { flex: 1, minHeight: 2, transition: "height 0.5s ease" },
  barLabel: { fontSize: 9, color: "#4a5568", letterSpacing: 1, textTransform: "uppercase", textAlign: "center" },
  legendRow: { display: "flex", gap: 16, marginTop: 12 },
  legend: { display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#4a5568" },
  dot: { display: "inline-block", width: 8, height: 8, borderRadius: "50%" },
  statRow: { display: "flex", gap: 16 },
};