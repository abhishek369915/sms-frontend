import { useState } from "react";

const API_BASE = "http://localhost:8090/api/auth";

export default function Login({ onLogin, onBack, onRegister, onNavigate, onLoginSuccess }) {
  const [form, setForm]         = useState({ usernameOrEmail: "", password: "" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res  = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Login failed");

      localStorage.setItem("sms_token", data.token);
      localStorage.setItem("sms_user",  JSON.stringify(data));

      // Support both old and new prop names
      if (onLogin)        onLogin(data);
      if (onLoginSuccess) onLoginSuccess(data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* Background */}
      <div style={s.bg} />
      <div style={s.grid} />

      <div style={s.card}>
        {/* Back button */}
        {onBack && (
          <button style={s.backBtn} onClick={onBack}>← Back to School</button>
        )}

        <div style={s.brand}>
          <span style={s.brandIcon}>⬡</span>
          <div>
            <p style={s.brandName}>Abhishek High School</p>
            <p style={s.brandSub}>STAFF PORTAL</p>
          </div>
        </div>

        <h2 style={s.title}>Sign In</h2>
        <p style={s.subtitle}>Access the School Management System</p>

        {error && <div style={s.errBox}>⚠ {error}</div>}

        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.fieldGroup}>
            <label style={s.label}>Username or Email</label>
            <input style={s.input} type="text" value={form.usernameOrEmail} required
              onChange={e => setForm(p => ({ ...p, usernameOrEmail: e.target.value }))}
              placeholder="Enter username" />
          </div>
          <div style={s.fieldGroup}>
            <label style={s.label}>Password</label>
            <div style={{ position: "relative" }}>
              <input style={s.input} type={showPass ? "text" : "password"} value={form.password} required
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Enter password" />
              <button type="button" style={s.eyeBtn} onClick={() => setShowPass(!showPass)}>
                {showPass ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button type="submit" style={s.submitBtn} disabled={loading}>
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        {(onRegister || onNavigate) && (
          <p style={s.registerLink}>
            New staff member?{" "}
            <button style={s.linkBtn} onClick={onRegister || (() => onNavigate?.("register"))}>
              Register here
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif", position: "relative", overflow: "hidden" },
  bg: { position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(200,169,110,0.05) 0%, transparent 70%)" },
  grid: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(200,169,110,0.03) 1px, transparent 1px), linear-gradient(90deg,rgba(200,169,110,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" },
  card: { background: "#0d1117", border: "1px solid #1a2540", padding: "48px", width: "100%", maxWidth: 420, position: "relative", zIndex: 1 },
  backBtn: { background: "transparent", border: "none", color: "#4a5568", fontSize: 11, letterSpacing: 1, cursor: "pointer", fontFamily: "'Georgia',serif", marginBottom: 24, padding: 0, display: "block" },
  brand: { display: "flex", alignItems: "center", gap: 12, marginBottom: 32 },
  brandIcon: { fontSize: 24, color: "#c8a96e" },
  brandName: { color: "#e8dcc8", fontSize: 13, letterSpacing: 2, margin: 0 },
  brandSub: { color: "#c8a96e", fontSize: 9, letterSpacing: 3, margin: 0 },
  title: { color: "#e8dcc8", fontSize: 24, fontWeight: 400, margin: "0 0 8px" },
  subtitle: { color: "#4a5568", fontSize: 12, margin: "0 0 28px" },
  errBox: { background: "rgba(220,53,69,0.1)", border: "1px solid rgba(220,53,69,0.3)", color: "#f87171", padding: "12px 16px", fontSize: 13, marginBottom: 20 },
  form: { display: "flex", flexDirection: "column", gap: 20 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 8 },
  label: { color: "#6b7fa3", fontSize: 10, letterSpacing: 2, textTransform: "uppercase" },
  input: { background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "12px 16px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" },
  eyeBtn: { position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#4a5568", fontSize: 10, cursor: "pointer", letterSpacing: 1, fontFamily: "'Georgia',serif" },
  submitBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "14px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", marginTop: 8 },
  registerLink: { color: "#4a5568", fontSize: 12, textAlign: "center", marginTop: 20, marginBottom: 0 },
  linkBtn: { background: "none", border: "none", color: "#c8a96e", fontSize: 12, cursor: "pointer", fontFamily: "'Georgia',serif" },
};