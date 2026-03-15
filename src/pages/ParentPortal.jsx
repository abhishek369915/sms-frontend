import { useState, useEffect } from "react";
import { parentService } from "../services/phase2Services";

export default function ParentPortal({ onBack }) {
  const [parentId,   setParentId]   = useState(localStorage.getItem("sms_parent_id") || "");
  const [profile,    setProfile]    = useState(null);
  const [children,   setChildren]   = useState([]);
  const [activeChild, setActiveChild] = useState(null);
  const [childData,  setChildData]  = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [childLoading, setChildLoading] = useState(false);
  const [error,      setError]      = useState("");
  const [activeTab,  setActiveTab]  = useState("overview");

  const loadParent = async (id) => {
    if (!id) return;
    setLoading(true); setError("");
    try {
      const [prof, ch] = await Promise.all([
        parentService.getByUserId(id).catch(() => null),
        parentService.getChildren(id),
      ]);
      if (prof) setProfile(prof);
      setChildren(Array.isArray(ch) ? ch : []);
      localStorage.setItem("sms_parent_id", id);
      if (ch?.[0]?.id) loadChild(ch[0].id);
    } catch (err) { setError("Parent not found. Please check your ID."); }
    finally { setLoading(false); }
  };

  const loadChild = async (studentId) => {
    setActiveChild(studentId); setChildLoading(true);
    try {
      const data = await parentService.getChildDashboard(studentId);
      setChildData(data); setActiveTab("overview");
    } catch (err) { setError(err.message); }
    finally { setChildLoading(false); }
  };

  if (!children.length && !profile) return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia',serif", padding: 20 }}>
      <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "48px", maxWidth: 400, width: "100%" }}>
        {onBack && <button style={{ background: "none", border: "none", color: "#4a5568", fontSize: 11, letterSpacing: 1, cursor: "pointer", fontFamily: "'Georgia',serif", marginBottom: 24, padding: 0 }} onClick={onBack}>← Back</button>}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <span style={{ fontSize: 22, color: "#c8a96e" }}>⬡</span>
          <div>
            <p style={{ margin: 0, fontSize: 13, color: "#e8dcc8", letterSpacing: 2 }}>Abhishek HIGH SCHOOL</p>
            <p style={{ margin: 0, fontSize: 9, color: "#c8a96e", letterSpacing: 2 }}>PARENT PORTAL</p>
          </div>
        </div>
        <h2 style={{ color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: "0 0 8px" }}>Parent Login</h2>
        <p style={{ color: "#4a5568", fontSize: 12, margin: "0 0 28px" }}>Enter your Parent ID or User ID to track your child's progress</p>
        {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "12px 16px", fontSize: 13, marginBottom: 16 }}>⚠ {error}</div>}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
          <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Parent / User ID</label>
          <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "12px 16px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
            value={parentId} onChange={e => setParentId(e.target.value)}
            placeholder="Enter your ID" onKeyDown={e => e.key === "Enter" && loadParent(parentId)} />
        </div>
        <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "14px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", width: "100%" }}
          onClick={() => loadParent(parentId)} disabled={loading}>
          {loading ? "Loading..." : "View My Children →"}
        </button>
      </div>
    </div>
  );

  const TABS = ["overview","attendance","academics","fees","homework"];

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "'Georgia',serif", color: "#e8dcc8" }}>
      {/* Topbar */}
      <div style={{ background: "#0d1117", borderBottom: "1px solid #1a2540", padding: "14px 36px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 18, color: "#c8a96e" }}>⬡</span>
          <p style={{ margin: 0, fontSize: 12, color: "#e8dcc8", letterSpacing: 2 }}>PARENT PORTAL</p>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {profile && <span style={{ color: "#6b7fa3", fontSize: 12 }}>{profile.parentName}</span>}
          <button style={{ background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "6px 14px", fontSize: 10, letterSpacing: 2, cursor: "pointer", fontFamily: "'Georgia',serif" }}
            onClick={() => { setProfile(null); setChildren([]); setChildData(null); setParentId(""); }}>Sign Out</button>
        </div>
      </div>

      <div style={{ padding: "28px 36px" }}>
        {/* Child Selector */}
        {children.length > 1 && (
          <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
            {children.map(child => (
              <button key={child.id}
                style={{ background: activeChild === child.id ? "rgba(200,169,110,0.1)" : "#0d1117", border: `1px solid ${activeChild === child.id ? "#c8a96e" : "#1a2540"}`, color: activeChild === child.id ? "#c8a96e" : "#6b7fa3", padding: "12px 20px", cursor: "pointer", fontFamily: "'Georgia',serif", textAlign: "left" }}
                onClick={() => loadChild(child.id)}>
                <p style={{ margin: "0 0 4px", fontSize: 13, color: "inherit" }}>{child.name}</p>
                <p style={{ margin: 0, fontSize: 10, color: "#4a5568" }}>Grade {child.grade} · {child.className}</p>
              </button>
            ))}
          </div>
        )}

        {childLoading ? <p style={{ color: "#4a5568" }}>◌ Loading...</p>
        : childData && (
          <>
            {/* Child Header */}
            <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px" }}>Student Profile</p>
                <h2 style={{ color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: "0 0 4px" }}>
                  {childData.profile?.firstName} {childData.profile?.lastName}
                </h2>
                <p style={{ color: "#6b7fa3", fontSize: 12, margin: 0 }}>
                  {childData.profile?.studentId} · Grade {childData.profile?.grade} · {childData.profile?.className}
                </p>
              </div>
              <div style={{ display: "flex", gap: 24 }}>
                <KPI label="Attendance" value={`${childData.attendance?.attendanceRate || 0}%`} color={childData.attendance?.attendanceRate >= 75 ? "#34d399" : "#f87171"} />
                <KPI label="Subjects"   value={childData.academics?.total || 0}               color="#c8a96e" />
                <KPI label="Fees Due"   value={`₹${childData.fees?.totalDue || 0}`}           color={childData.fees?.totalDue > 0 ? "#f87171" : "#34d399"} />
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #1a2540", marginBottom: 24 }}>
              {TABS.map(tab => (
                <button key={tab} style={{ background: "transparent", border: "none", borderBottom: `2px solid ${activeTab === tab ? "#c8a96e" : "transparent"}`, color: activeTab === tab ? "#c8a96e" : "#4a5568", padding: "10px 20px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", marginBottom: -1 }}
                  onClick={() => setActiveTab(tab)}>{tab}</button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === "overview" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <InfoCard title="Attendance Summary">
                  <StatRow label="Total Days"      value={childData.attendance?.total} />
                  <StatRow label="Present"         value={childData.attendance?.present} color="#34d399" />
                  <StatRow label="Absent"          value={childData.attendance?.absent}  color="#f87171" />
                  <StatRow label="Attendance Rate" value={`${childData.attendance?.attendanceRate}%`} color={childData.attendance?.attendanceRate >= 75 ? "#34d399" : "#f87171"} />
                </InfoCard>
                <InfoCard title="Academic Summary">
                  <StatRow label="Total Subjects" value={childData.academics?.total} />
                  <StatRow label="Passed"         value={childData.academics?.passed}        color="#34d399" />
                  <StatRow label="Failed"         value={childData.academics?.failed}        color="#f87171" />
                  <StatRow label="Average Score"  value={`${childData.academics?.avgPercentage}%`} color="#c8a96e" />
                </InfoCard>
                <InfoCard title="Fee Status">
                  <StatRow label="Pending Count" value={childData.fees?.pendingCount} color="#fbbf24" />
                  <StatRow label="Total Due"     value={`₹${childData.fees?.totalDue}`}  color="#f87171" />
                  <StatRow label="Total Paid"    value={`₹${childData.fees?.totalPaid}`} color="#34d399" />
                </InfoCard>
                {childData.transport && (
                  <InfoCard title="Transport">
                    <StatRow label="Route"     value={childData.transport.routeName} />
                    <StatRow label="Bus"       value={childData.transport.busNumber} />
                    <StatRow label="Driver"    value={childData.transport.driverName} />
                    <StatRow label="Departure" value={childData.transport.departureTime} />
                    <StatRow label="Return"    value={childData.transport.returnTime} />
                  </InfoCard>
                )}
              </div>
            )}

            {/* Attendance */}
            {activeTab === "attendance" && (
              <div style={{ background: "#0d1117", border: "1px solid #1a2540" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", background: "#080c14", borderBottom: "1px solid #1a2540" }}>
                  {["Date","Subject","Status"].map(h => <div key={h} style={{ padding: "10px 16px", fontSize: 9, color: "#4a5568", letterSpacing: 2 }}>{h}</div>)}
                </div>
                {(childData.attendance?.recentRecords || []).map((r,i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderBottom: "1px solid #0a0a0f" }}>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#6b7fa3" }}>{r.date?.toString()}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#e8dcc8" }}>{r.subjectName || "—"}</div>
                    <div style={{ padding: "10px 16px" }}>
                      <span style={{ fontSize: 10, padding: "2px 8px", border: "1px solid", background: r.status === "PRESENT" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: r.status === "PRESENT" ? "#34d399" : "#f87171", borderColor: r.status === "PRESENT" ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)" }}>
                        {r.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Academics */}
            {activeTab === "academics" && (
              <div style={{ background: "#0d1117", border: "1px solid #1a2540" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", background: "#080c14", borderBottom: "1px solid #1a2540" }}>
                  {["Subject","Exam","Marks","Grade","Result"].map(h => <div key={h} style={{ padding: "10px 16px", fontSize: 9, color: "#4a5568", letterSpacing: 2 }}>{h}</div>)}
                </div>
                {(childData.academics?.marks || []).map((m,i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", borderBottom: "1px solid #0a0a0f" }}>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#e8dcc8" }}>{m.subjectName}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#6b7fa3" }}>{m.examType}</div>
                    <div style={{ padding: "10px 16px", fontSize: 12, color: "#c8a96e" }}>{m.marksObtained}/{m.totalMarks}</div>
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

            {/* Fees */}
            {activeTab === "fees" && (
              <div>
                <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
                  <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                    <div style={{ fontSize: 24, color: "#f87171" }}>₹{childData.fees?.totalDue}</div>
                    <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Total Due</div>
                  </div>
                  <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", flex: 1 }}>
                    <div style={{ fontSize: 24, color: "#34d399" }}>₹{childData.fees?.totalPaid}</div>
                    <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Total Paid</div>
                  </div>
                </div>
                <p style={{ color: "#4a5568", fontSize: 13 }}>For payments, please visit the school office or contact: <span style={{ color: "#c8a96e" }}>accounts@Abhishekhigh.edu</span></p>
              </div>
            )}

            {/* Homework */}
            {activeTab === "homework" && (
              <div>
                {!childData.homework?.length ? <p style={{ color: "#4a5568" }}>No active homework.</p> : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
                    {childData.homework.map((hw,i) => (
                      <div key={i} style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "16px" }}>
                        <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 1, margin: "0 0 8px" }}>{hw.subjectName} · {hw.type}</p>
                        <h3 style={{ color: "#e8dcc8", fontSize: 14, fontWeight: 400, margin: "0 0 6px" }}>{hw.title}</h3>
                        <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>📅 Due: {hw.dueDate}</p>
                        {hw.description && <p style={{ color: "#6b7fa3", fontSize: 11, margin: "6px 0 0", lineHeight: 1.5 }}>{hw.description.slice(0,80)}...</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const KPI = ({ label, value, color }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 24, color, fontFamily: "'Georgia',serif" }}>{value}</div>
    <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{label}</div>
  </div>
);
const InfoCard = ({ title, children }) => (
  <div style={{ background: "#080c14", border: "1px solid #1a2540", padding: "20px 24px" }}>
    <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 16px" }}>{title}</p>
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>
  </div>
);
const StatRow = ({ label, value, color = "#e8dcc8" }) => (
  <div style={{ display: "flex", justifyContent: "space-between" }}>
    <span style={{ color: "#6b7fa3", fontSize: 12 }}>{label}</span>
    <span style={{ color, fontSize: 13 }}>{value ?? "—"}</span>
  </div>
);