import { useState } from "react";
import Students      from "./Students";
import Teachers      from "./Teachers";
import Classes       from "./Classes";
import Attendance    from "./Attendance";
import Exams         from "./Exams";
import Fees          from "./Fees";
import Timetable     from "./Timetable";
import Library       from "./Library";
import Assignments   from "./Assignments";
import Notifications from "./Notifications";
import Quiz          from "./Quiz";
import Analytics     from "./Analytics";
import Transport     from "./Transport";
import Payroll       from "./Payroll";
import Admissions    from "./Admissions";
import SchoolCMS     from "./SchoolCMS";
import Homework      from "./Homework";
import NotificationBell from "../components/NotificationBell";

const NAV_SECTIONS = [
  {
    label: "OVERVIEW",
    roles: ["ADMIN","TEACHER","ACCOUNTANT"],
    items: [
      { key: "dashboard",     icon: "⬡", label: "Dashboard",     roles: ["ADMIN","TEACHER","ACCOUNTANT"] },
      { key: "analytics",     icon: "◈", label: "Analytics",     roles: ["ADMIN","TEACHER"] },
    ],
  },
  {
    label: "CORE",
    roles: ["ADMIN","TEACHER"],
    items: [
      { key: "students",      icon: "◈", label: "Students",      roles: ["ADMIN","TEACHER"] },
      { key: "teachers",      icon: "◎", label: "Teachers",      roles: ["ADMIN"] },
      { key: "classes",       icon: "▣", label: "Classes",       roles: ["ADMIN","TEACHER"] },
      { key: "attendance",    icon: "◉", label: "Attendance",    roles: ["ADMIN","TEACHER"] },
    ],
  },
  {
    label: "ACADEMIC",
    roles: ["ADMIN","TEACHER"],
    items: [
      { key: "exams",         icon: "✦", label: "Exams",         roles: ["ADMIN","TEACHER"] },
      { key: "homework",      icon: "✏", label: "Homework",      roles: ["ADMIN","TEACHER"] },
      { key: "assignments",   icon: "◧", label: "Assignments",   roles: ["ADMIN","TEACHER"] },
      { key: "quiz",          icon: "?", label: "Quizzes",       roles: ["ADMIN","TEACHER"] },
      { key: "timetable",     icon: "▦", label: "Timetable",     roles: ["ADMIN","TEACHER"] },
    ],
  },
  {
    label: "ADMIN",
    roles: ["ADMIN","ACCOUNTANT"],
    items: [
      { key: "fees",          icon: "₹", label: "Fees",          roles: ["ADMIN","ACCOUNTANT"] },
      { key: "payroll",       icon: "💰",label: "Payroll",       roles: ["ADMIN","ACCOUNTANT"] },
      { key: "transport",     icon: "🚌",label: "Transport",     roles: ["ADMIN"] },
      { key: "library",       icon: "⊞", label: "Library",       roles: ["ADMIN","TEACHER"] },
      { key: "admissions",    icon: "📋",label: "Admissions",    roles: ["ADMIN"] },
      { key: "notifications", icon: "◬", label: "Notifications", roles: ["ADMIN","TEACHER"] },
      { key: "school-cms",    icon: "⬡", label: "Website CMS",   roles: ["ADMIN"] },
    ],
  },
];

const ALL_ITEMS = NAV_SECTIONS.flatMap(s => s.items);

function getUserRole(user) {
  if (!user?.roles) return "TEACHER";
  const roles = user.roles;
  if (roles.includes("ROLE_ADMIN")      || roles.includes("ADMIN"))      return "ADMIN";
  if (roles.includes("ROLE_ACCOUNTANT") || roles.includes("ACCOUNTANT")) return "ACCOUNTANT";
  if (roles.includes("ROLE_TEACHER")    || roles.includes("TEACHER"))    return "TEACHER";
  return "TEACHER";
}

function canAccess(itemRoles, userRole) {
  return itemRoles.includes(userRole);
}

export default function Dashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("dashboard");
  const userRole = getUserRole(user);

  return (
    <div style={s.layout}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.sidebarBrand}>
          <span style={s.brandIcon}>⬡</span>
          <span style={s.brandText}>SMS</span>
        </div>
        <nav style={s.nav}>
          {NAV_SECTIONS.map(section => {
            const visibleItems = section.items.filter(item => canAccess(item.roles, userRole));
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.label}>
                <p style={s.sectionLabel}>{section.label}</p>
                {visibleItems.map(item => (
                  <button key={item.key}
                    style={{ ...s.navItem, ...(activePage === item.key ? s.navItemActive : {}) }}
                    onClick={() => setActivePage(item.key)}>
                    <span style={s.navIcon}>{item.icon}</span>
                    <span style={s.navLabel}>{item.label}</span>
                    {activePage === item.key && <span style={s.navIndicator} />}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>
        <div style={s.sidebarFooter}>
          <div style={s.userInfo}>
            <div style={s.userAvatar}>{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <p style={s.userName}>{user?.username}</p>
              <p style={s.userRole}>{userRole}</p>
            </div>
          </div>
          <button style={s.logoutBtn} onClick={onLogout}>Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <main style={s.main}>
        <div style={s.topbar}>
          <p style={s.topbarMeta}>
            {ALL_ITEMS.find(n => n.key === activePage)?.icon}{" "}
            {ALL_ITEMS.find(n => n.key === activePage)?.label || "Dashboard"}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <p style={s.topbarDate}>
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
            <NotificationBell />
          </div>
        </div>
        <div style={s.content}>
          {activePage === "dashboard"     && <DashboardHome user={user} userRole={userRole} onNavigate={setActivePage} />}
          {activePage === "analytics"     && <Analytics />}
          {activePage === "students"      && <Students />}
          {activePage === "teachers"      && <Teachers />}
          {activePage === "classes"       && <Classes />}
          {activePage === "attendance"    && <Attendance />}
          {activePage === "exams"         && <Exams />}
          {activePage === "homework"      && <Homework />}
          {activePage === "assignments"   && <Assignments />}
          {activePage === "quiz"          && <Quiz />}
          {activePage === "timetable"     && <Timetable />}
          {activePage === "fees"          && <Fees />}
          {activePage === "payroll"       && <Payroll />}
          {activePage === "transport"     && <Transport />}
          {activePage === "library"       && <Library />}
          {activePage === "admissions"    && <Admissions />}
          {activePage === "notifications" && <Notifications />}
          {activePage === "school-cms"    && <SchoolCMS />}
        </div>
      </main>
    </div>
  );
}

function DashboardHome({ user, userRole, onNavigate }) {
  const ALL_CARDS = [
    { label: "Analytics",     icon: "◈", desc: "Charts & insights",          key: "analytics",     color: "#c8a96e",  roles: ["ADMIN","TEACHER"] },
    { label: "Students",      icon: "◈", desc: "Manage enrollments",          key: "students",      color: "#6b7fa3",  roles: ["ADMIN","TEACHER"] },
    { label: "Teachers",      icon: "◎", desc: "Staff management",            key: "teachers",      color: "#34d399",  roles: ["ADMIN"] },
    { label: "Classes",       icon: "▣", desc: "Classes & subjects",           key: "classes",       color: "#f87171",  roles: ["ADMIN","TEACHER"] },
    { label: "Attendance",    icon: "◉", desc: "Mark & track attendance",      key: "attendance",    color: "#a78bfa",  roles: ["ADMIN","TEACHER"] },
    { label: "Exams",         icon: "✦", desc: "Exams, marks & reports",       key: "exams",         color: "#fbbf24",  roles: ["ADMIN","TEACHER"] },
    { label: "Homework",      icon: "✏", desc: "Assign & track homework",      key: "homework",      color: "#34d399",  roles: ["ADMIN","TEACHER"] },
    { label: "Assignments",   icon: "◧", desc: "Assign & grade work",          key: "assignments",   color: "#6b7fa3",  roles: ["ADMIN","TEACHER"] },
    { label: "Quizzes",       icon: "?", desc: "Create & take quizzes",        key: "quiz",          color: "#a78bfa",  roles: ["ADMIN","TEACHER"] },
    { label: "Timetable",     icon: "▦", desc: "Weekly class schedules",       key: "timetable",     color: "#c8a96e",  roles: ["ADMIN","TEACHER"] },
    { label: "Fees",          icon: "₹", desc: "Fee collection & tracking",    key: "fees",          color: "#fbbf24",  roles: ["ADMIN","ACCOUNTANT"] },
    { label: "Payroll",       icon: "💰",desc: "Staff salary management",      key: "payroll",       color: "#c8a96e",  roles: ["ADMIN","ACCOUNTANT"] },
    { label: "Transport",     icon: "🚌",desc: "Bus routes & stops",           key: "transport",     color: "#34d399",  roles: ["ADMIN"] },
    { label: "Library",       icon: "⊞", desc: "Books & issue management",     key: "library",       color: "#a78bfa",  roles: ["ADMIN","TEACHER"] },
    { label: "Admissions",    icon: "📋",desc: "Review applications",          key: "admissions",    color: "#f87171",  roles: ["ADMIN"] },
    { label: "Notifications", icon: "◬", desc: "Announcements & alerts",       key: "notifications", color: "#f87171",  roles: ["ADMIN","TEACHER"] },
    { label: "Website CMS",   icon: "⬡", desc: "Manage public website",        key: "school-cms",    color: "#c8a96e",  roles: ["ADMIN"] },
  ];

  const cards = ALL_CARDS.filter(c => c.roles.includes(userRole));

  return (
    <div>
      <div style={s.welcomeBox}>
        <p style={s.welcomeMeta}>WELCOME BACK</p>
        <h1 style={s.welcomeTitle}>{user?.username} ✦</h1>
        <p style={s.welcomeSub}>
          Abhishek High School · {userRole} · Academic Year 2025–2026
        </p>
      </div>
      <div style={s.quickCards}>
        {cards.map(card => (
          <button key={card.key} style={s.quickCard} onClick={() => onNavigate(card.key)}>
            <span style={{ ...s.quickCardIcon, color: card.color }}>{card.icon}</span>
            <p style={s.quickCardLabel}>{card.label}</p>
            <p style={s.quickCardDesc}>{card.desc}</p>
            <span style={{ ...s.quickCardArrow, color: card.color }}>→</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const s = {
  layout: { display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "'Georgia', serif" },
  sidebar: { width: 240, background: "#0d1117", borderRight: "1px solid #1a2540", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflowY: "auto" },
  sidebarBrand: { display: "flex", alignItems: "center", gap: 12, padding: "24px 24px 20px", borderBottom: "1px solid #1a2540", flexShrink: 0 },
  brandIcon: { fontSize: 24, color: "#c8a96e" },
  brandText: { fontSize: 18, color: "#e8dcc8", letterSpacing: 8, textTransform: "uppercase" },
  nav: { flex: 1, padding: "12px 12px", display: "flex", flexDirection: "column" },
  sectionLabel: { fontSize: 9, color: "#2a3a5a", letterSpacing: 3, textTransform: "uppercase", margin: "16px 12px 6px 12px" },
  navItem: { display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", background: "transparent", border: "none", color: "#4a5568", cursor: "pointer", fontFamily: "'Georgia', serif", fontSize: 13, letterSpacing: 0.5, textAlign: "left", width: "100%", position: "relative" },
  navItemActive: { color: "#e8dcc8", background: "rgba(200,169,110,0.06)" },
  navIcon: { fontSize: 14, width: 18, textAlign: "center", flexShrink: 0 },
  navLabel: { flex: 1 },
  navIndicator: { position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", width: 3, height: 18, background: "#c8a96e" },
  sidebarFooter: { padding: "14px", borderTop: "1px solid #1a2540", display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 },
  userInfo: { display: "flex", alignItems: "center", gap: 10 },
  userAvatar: { width: 32, height: 32, background: "linear-gradient(135deg,#1a2540,#0d1929)", border: "1px solid #c8a96e", display: "flex", alignItems: "center", justifyContent: "center", color: "#c8a96e", fontSize: 13, fontWeight: 700, flexShrink: 0 },
  userName: { color: "#e8dcc8", fontSize: 12, margin: "0 0 2px 0" },
  userRole: { color: "#c8a96e", fontSize: 9, letterSpacing: 2, textTransform: "uppercase", margin: 0 },
  logoutBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "8px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", width: "100%" },
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "auto" },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 36px", borderBottom: "1px solid #1a2540", background: "#0a0a0f", position: "sticky", top: 0, zIndex: 10 },
  topbarMeta: { color: "#6b7fa3", fontSize: 13, margin: 0, letterSpacing: 1 },
  topbarDate: { color: "#2a3a5a", fontSize: 12, margin: 0 },
  content: { padding: "36px", flex: 1 },
  welcomeBox: { marginBottom: 36 },
  welcomeMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 8px 0" },
  welcomeTitle: { fontSize: 38, fontWeight: 400, color: "#e8dcc8", margin: "0 0 8px 0" },
  welcomeSub: { color: "#4a5568", fontSize: 13, margin: 0, letterSpacing: 1 },
  quickCards: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 },
  quickCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "22px 20px", textAlign: "left", cursor: "pointer", fontFamily: "'Georgia', serif", display: "flex", flexDirection: "column", gap: 5 },
  quickCardIcon: { fontSize: 20, marginBottom: 4 },
  quickCardLabel: { color: "#e8dcc8", fontSize: 14, fontWeight: 400, margin: 0 },
  quickCardDesc: { color: "#4a5568", fontSize: 11, margin: 0 },
  quickCardArrow: { fontSize: 16, marginTop: 6 },
};