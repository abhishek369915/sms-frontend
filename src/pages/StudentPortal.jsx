import { useState, useEffect } from "react";
import { studentPortalService } from "../services/extraServices";

export default function StudentPortal({ onBack }) {
  const [studentId, setStudentId] = useState(localStorage.getItem("sms_student_id") || "");
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");

  const load = async (id) => {
    if (!id) return;
    setLoading(true); setError("");
    try {
      const result = await studentPortalService.getDashboard(id);
      setData(result);
      localStorage.setItem("sms_student_id", id);
    } catch (err) { setError("Student not found. Please check your ID."); }
    finally { setLoading(false); }
  };

  if (!data) return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia',serif", padding: 20 }}>
      <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "48px", maxWidth: 400, width: "100%" }}>
        {onBack && <button style={{ background: "none", border: "none", color: "#4a5568", fontSize: 11, letterSpacing: 1, cursor: "pointer", fontFamily: "'Georgia',serif", marginBottom: 24, padding: 0 }} onClick={onBack}>← Back</button>}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <span style={{ fontSize: 22, color: "#c8a96e" }}>⬡</span>
          <div>
            <p style={{ margin: 0, fontSize: 13, color: "#e8dcc8", letterSpacing: 2 }}>Abhishek HIGH SCHOOL</p>
            <p style={{ margin: 0, fontSize: 9, color: "#c8a96e", letterSpacing: 2 }}>STUDENT PORTAL</p>
          </div>
        </div>
        <h2 style={{ color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: "0 0 8px" }}>Student Login</h2>
        <p style={{ color: "#4a5568", fontSize: 12, margin: "0 0 28px" }}>Enter your Student ID to view your dashboard</p>
        {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "12px 16px", fontSize: 13, marginBottom: 16 }}>⚠ {error}</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
          <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Student ID</label>
          <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "12px 16px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
            value={studentId} onChange={e => setStudentId(e.target.value)}
            placeholder="e.g. SMS2026001" onKeyDown={e => e.key === "Enter" && load(studentId)} />
        </div>
        <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "14px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", width: "100%" }}
          onClick={() => load(studentId)} disabled={loading}>
          {loading ? "Loading..." : "View My Dashboard →"}
        </button>
      </div>
    </div>
  );

  const profile    = data.profile    || {};
  const attendance = data.attendance || {};
  const marks      = data.marks      || [];
  const fees       = data.fees       || {};
  const assignments= data.assignments|| [];
  const notifications = data.notifications || [];
  const transport  = data.transport  || null;
  const issues     = data.libraryIssues || [];

  const TABS = ["dashboard","attendance","marks","fees","assignments"];

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "'Georgia',serif", color: "#e8dcc8" }}>
      {/* Top bar */}
      <div style={{ background: "#0d1117", borderBottom: "1px solid #1a2540", padding: "14px 36px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 18, color: "#c8a96e" }}>⬡</span>
          <p style={{ margin: 0, fontSize: 12, color: "#e8dcc8", letterSpacing: 2 }}>STUDENT PORTAL</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <span style={{ color: "#6b7fa3", fontSize: 12 }}>{profile.firstName} {profile.lastName}</span>
          <span style={{ color: "#c8a96e", fontSize: 11, fontFamily: "monospace" }}>{profile.studentId}</span>
          <button style={{ background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "6px 14px", fontSize: 10, letterSpacing: 2, cursor: "pointer", fontFamily: "'Georgia',serif" }}
            onClick={() => { setData(null); setStudentId(""); }}>Sign Out</button>
        </div>
      </div>

      <div style={{ padding: "28px 36px" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1a2540", marginBottom: 28 }}>
          {TABS.map(tab => (
            <button key={tab} style={{ background: "transparent", border: "none", borderBottom: `2px solid ${activeTab === tab ? "#c8a96e" : "transparent"}`, color: activeTab === tab ? "#c8a96e" : "#4a5568", padding: "10px 20px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", marginBottom: -1 }}
              onClick={() => setActiveTab(tab)}>
              {tab}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Attendance Rate",  value: `${attendance.attendanceRate || 0}%`, color: attendance.attendanceRate >= 75 ? "#34d399" : "#f87171" },
                { label: "Subjects",         value: marks.length,        color: "#c8a96e" },
                { label: "Fees Due",         value: `₹${fees.totalDue || 0}`, color: fees.totalDue > 0 ? "#f87171" : "#34d399" },
                { label: "Books Issued",     value: issues.length,       color: "#a78bfa" },
              ].map(kpi => (
                <div key={kpi.label} style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px" }}>
                  <div style={{ fontSize: 28, color: kpi.color }}>{kpi.value}</div>
                  <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{kpi.label}</div>
                </div>
              ))}
            </div>

            {/* Notifications */}
            {notifications.length > 0 && (
              <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", marginBottom: 20 }}>
                <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 16px" }}>◬ Announcements</p>
                {notifications.slice(0,3).map((n,i) => (
                  <div key={i} style={{ padding: "12px 0", borderBottom: i < 2 ? "1px solid #1a2540" : "none" }}>
                    <p style={{ color: "#e8dcc8", fontSize: 13, margin: "0 0 4px" }}>{n.title}</p>
                    <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{n.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Transport */}
            {transport && (
              <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px" }}>
                <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 16px" }}>🚌 Your Bus Route</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
                  <InfoBox label="Route"     value={transport.routeName} />
                  <InfoBox label="Bus"       value={transport.busNumber} />
                  <InfoBox label="Driver"    value={transport.driverName} />
                  <InfoBox label="Departure" value={transport.departureTime} />
                  <InfoBox label="Arrival"   value={transport.arrivalTime} />
                  <InfoBox label="Return"    value={transport.returnTime} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === "attendance" && (
          <div>
            <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Total",    value: attendance.total,          color: "#e8dcc8" },
                { label: "Present",  value: attendance.present,        color: "#34d399" },
                { label: "Absent",   value: attendance.absent,         color: "#f87171" },
                { label: "Rate",     value: `${attendance.attendanceRate || 0}%`, color: "#c8a96e" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                  <div style={{ fontSize: 24, color: s.color }}>{s.value ?? "—"}</div>
                  <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#0d1117", border: "1px solid #1a2540" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", background: "#080c14", borderBottom: "1px solid #1a2540" }}>
                {["Date","Subject","Status"].map(h => <div key={h} style={{ padding: "10px 16px", fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" }}>{h}</div>)}
              </div>
              {(data.attendance?.records || []).slice(0,20).map((r,i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderBottom: "1px solid #0a0a0f" }}>
                  <div style={{ padding: "10px 16px", fontSize: 12, color: "#6b7fa3" }}>{r.date?.toString()}</div>
                  <div style={{ padding: "10px 16px", fontSize: 12, color: "#e8dcc8" }}>{r.subjectName || "—"}</div>
                  <div style={{ padding: "10px 16px" }}>
                    <span style={{ fontSize: 10, letterSpacing: 1, padding: "2px 8px", border: "1px solid", background: r.status === "PRESENT" ? "rgba(16,185,129,0.1)" : r.status === "ABSENT" ? "rgba(239,68,68,0.1)" : "rgba(251,191,36,0.1)", color: r.status === "PRESENT" ? "#34d399" : r.status === "ABSENT" ? "#f87171" : "#fbbf24", borderColor: r.status === "PRESENT" ? "rgba(16,185,129,0.3)" : r.status === "ABSENT" ? "rgba(239,68,68,0.3)" : "rgba(251,191,36,0.3)" }}>
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Marks Tab */}
        {activeTab === "marks" && (
          <div>
            {marks.length === 0 ? <p style={{ color: "#4a5568" }}>No marks available yet.</p> : (
              <div style={{ background: "#0d1117", border: "1px solid #1a2540" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr 1fr", background: "#080c14", borderBottom: "1px solid #1a2540" }}>
                  {["Subject","Exam","Marks","Percentage","Grade","Result"].map(h => <div key={h} style={{ padding: "10px 16px", fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" }}>{h}</div>)}
                </div>
                {marks.map((m,i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr 1fr", borderBottom: "1px solid #0a0a0f" }}>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#e8dcc8" }}>{m.subjectName}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#6b7fa3" }}>{m.examType}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#c8a96e" }}>{m.marksObtained}/{m.totalMarks}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#e8dcc8" }}>{m.percentage}%</div>
                    <div style={{ padding: "10px 16px", fontSize: 14, color: "#c8a96e", fontWeight: 700 }}>{m.letterGrade}</div>
                    <div style={{ padding: "10px 16px" }}>
                      <span style={{ fontSize: 10, padding: "2px 8px", border: "1px solid", background: m.result === "PASS" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: m.result === "PASS" ? "#34d399" : "#f87171", borderColor: m.result === "PASS" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)" }}>
                        {m.result}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Fees Tab */}
        {activeTab === "fees" && (
          <div>
            <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                <div style={{ fontSize: 24, color: "#e8dcc8" }}>{fees.totalFees ?? "—"}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Total Records</div>
              </div>
              <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                <div style={{ fontSize: 24, color: "#f87171" }}>{fees.pendingCount ?? "—"}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Pending</div>
              </div>
              <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                <div style={{ fontSize: 24, color: "#f87171" }}>₹{fees.totalDue ?? 0}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Total Due</div>
              </div>
            </div>
            <p style={{ color: "#6b7fa3", fontSize: 13 }}>For fee payment, please contact the school office or visit the Fee section on the staff portal.</p>
          </div>
        )}

        {/* Assignments Tab */}
        {activeTab === "assignments" && (
          <div>
            {assignments.length === 0 ? <p style={{ color: "#4a5568" }}>No active assignments.</p> : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
                {assignments.map((a,i) => (
                  <div key={i} style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                      <span style={{ fontSize: 10, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" }}>{a.assignmentCode}</span>
                      <span style={{ fontSize: 10, color: new Date(a.dueDate) < new Date() ? "#f87171" : "#34d399" }}>
                        {new Date(a.dueDate) < new Date() ? "OVERDUE" : "ACTIVE"}
                      </span>
                    </div>
                    <h3 style={{ color: "#e8dcc8", fontSize: 15, fontWeight: 400, margin: "0 0 6px" }}>{a.title}</h3>
                    <p style={{ color: "#6b7fa3", fontSize: 12, margin: "0 0 10px" }}>{a.subjectName}</p>
                    <p style={{ color: "#4a5568", fontSize: 11 }}>Due: {a.dueDate} · {a.totalMarks} marks</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const InfoBox = ({ label, value }) => (
  <div>
    <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 4px" }}>{label}</p>
    <p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{value || "—"}</p>
  </div>
);