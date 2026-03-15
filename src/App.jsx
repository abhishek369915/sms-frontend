import { useState, useEffect } from "react";
import LandingPage   from "./pages/LandingPage";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import Dashboard     from "./pages/Dashboard";
import AdmissionForm from "./pages/AdmissionForm";
import StudentPortal from "./pages/StudentPortal";
import ParentPortal  from "./pages/ParentPortal";
import ChatBot       from "./components/ChatBot";

export default function App() {
  const [view, setView] = useState("landing");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token    = localStorage.getItem("sms_token");
    const userData = localStorage.getItem("sms_user");
    if (token && userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser(parsed);
        // Route to correct portal based on role
        const role = getRole(parsed);
        if (role === "STUDENT") setView("student");
        else if (role === "PARENT") setView("parent");
        else setView("dashboard");
      } catch { localStorage.clear(); }
    }
  }, []);

  const getRole = (userData) => {
    const roles = userData?.roles || [];
    if (roles.includes("ROLE_STUDENT") || roles.includes("STUDENT")) return "STUDENT";
    if (roles.includes("ROLE_PARENT")  || roles.includes("PARENT"))  return "PARENT";
    return "STAFF";
  };

  const handleLogin = (userData) => {
    setUser(userData);
    const role = getRole(userData);
    if (role === "STUDENT") setView("student");
    else if (role === "PARENT") setView("parent");
    else setView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("sms_token");
    localStorage.removeItem("sms_user");
    localStorage.removeItem("sms_student_id");
    localStorage.removeItem("sms_parent_id");
    setUser(null);
    setView("landing");
  };

  return (
    <div style={{ margin: 0, padding: 0 }}>
      {view === "landing" && (
        <>
          <LandingPage
            onEnterSMS={()       => setView("login")}
            onApply={()          => setView("admission")}
            onStudentPortal={()  => setView("student")}
            onParentPortal={()   => setView("parent")}
          />
          <ChatBot />
        </>
      )}
      {view === "login"     && (
        <Login
          onLogin={handleLogin}
          onBack={() => setView("landing")}
          onRegister={() => setView("register")}
        />
      )}
      {view === "register"  && <Register onBack={() => setView("login")} />}
      {view === "dashboard" && <Dashboard user={user} onLogout={handleLogout} />}
      {view === "admission" && <AdmissionForm onClose={() => setView("landing")} />}
      {view === "student"   && <StudentPortal onBack={() => setView("landing")} />}
      {view === "parent"    && <ParentPortal  onBack={() => setView("landing")} />}
    </div>
  );
}