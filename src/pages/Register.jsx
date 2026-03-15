import { useState } from "react";

const API_BASE = "http://localhost:8090/api/auth";

export default function Register({ onNavigate }) {
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => onNavigate("login"), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStrength = (pwd) => {
    if (!pwd) return { level: 0, label: "", color: "#1a2540" };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { level: score, label: "Weak", color: "#ef4444" };
    if (score <= 3) return { level: score, label: "Moderate", color: "#f59e0b" };
    return { level: score, label: "Strong", color: "#10b981" };
  };

  const strength = getStrength(form.password);

  return (
    <div style={styles.page}>
      <div style={styles.leftPanel}>
        <div style={styles.brandArea}>
          <div style={styles.logo}>⬡</div>
          <h1 style={styles.brandName}>SMS</h1>
          <p style={styles.brandSub}>School Management System</p>
          <div style={styles.stepsBox}>
            <p style={styles.stepsTitle}>Get started in seconds</p>
            {["Create your account", "Connect to your school", "Manage everything"].map((s, i) => (
              <div key={i} style={styles.step}>
                <span style={styles.stepNum}>{i + 1}</span>
                <span style={styles.stepText}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={styles.decorLines}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ ...styles.decorLine, top: `${10 + i * 15}%`, opacity: 0.03 + i * 0.01 }} />
          ))}
        </div>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2 style={styles.formTitle}>Create account</h2>
            <p style={styles.formSubtitle}>Join your school's management system</p>
          </div>

          {error && <div style={styles.errorBox}>⚠ {error}</div>}
          {success && <div style={styles.successBox}>✓ {success}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Username</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>◈</span>
                <input
                  style={styles.input}
                  name="username"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={handleChange}
                  required
                  minLength={3}
                  maxLength={50}
                />
              </div>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email Address</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>◎</span>
                <input
                  style={styles.input}
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>◉</span>
                <input
                  style={styles.input}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "◔" : "◕"}
                </button>
              </div>
              {form.password && (
                <div style={styles.strengthBar}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        style={{
                          ...styles.strengthSegment,
                          background: i < strength.level ? strength.color : "#1a2540",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ ...styles.strengthLabel, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Confirm Password</label>
              <div style={{
                ...styles.inputWrap,
                borderColor: form.confirmPassword && form.password !== form.confirmPassword
                  ? "rgba(239,68,68,0.4)" : "#1a2540"
              }}>
                <span style={styles.inputIcon}>◉</span>
                <input
                  style={styles.input}
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
                {form.confirmPassword && (
                  <span style={{ padding: "0 14px", color: form.password === form.confirmPassword ? "#10b981" : "#ef4444" }}>
                    {form.password === form.confirmPassword ? "✓" : "✗"}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? "◌ Creating account..." : "Create Account →"}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>Already have an account?</span>
            <span style={styles.dividerLine} />
          </div>

          <button style={styles.switchBtn} onClick={() => onNavigate("login")}>
            Sign in instead
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "'Georgia', serif",
    background: "#0a0a0f",
  },
  leftPanel: {
    width: "42%",
    background: "linear-gradient(145deg, #0d1117 0%, #0a0f1e 50%, #060b18 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    borderRight: "1px solid #1a2540",
  },
  brandArea: {
    textAlign: "center",
    zIndex: 2,
    position: "relative",
    padding: "0 40px",
  },
  logo: {
    fontSize: 48,
    color: "#c8a96e",
    marginBottom: 10,
    filter: "drop-shadow(0 0 20px rgba(200,169,110,0.4))",
  },
  brandName: {
    fontSize: 56,
    fontWeight: 400,
    color: "#e8dcc8",
    margin: "0 0 6px 0",
    letterSpacing: 12,
    textTransform: "uppercase",
  },
  brandSub: {
    fontSize: 12,
    color: "#6b7fa3",
    letterSpacing: 4,
    textTransform: "uppercase",
    marginBottom: 40,
  },
  stepsBox: {
    textAlign: "left",
    borderTop: "1px solid #1a2540",
    paddingTop: 28,
  },
  stepsTitle: {
    color: "#c8a96e",
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 16,
  },
  step: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  stepNum: {
    width: 24,
    height: 24,
    border: "1px solid #c8a96e",
    color: "#c8a96e",
    fontSize: 11,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepText: {
    color: "#6b7fa3",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  decorLines: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
  },
  decorLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    background: "linear-gradient(90deg, transparent, #c8a96e, transparent)",
  },
  rightPanel: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0a0a0f",
    padding: "40px 24px",
  },
  formCard: {
    width: "100%",
    maxWidth: 420,
  },
  formHeader: {
    marginBottom: 32,
  },
  formTitle: {
    fontSize: 32,
    fontWeight: 400,
    color: "#e8dcc8",
    margin: "0 0 8px 0",
    letterSpacing: 1,
  },
  formSubtitle: {
    fontSize: 14,
    color: "#4a5568",
    margin: 0,
    letterSpacing: 0.5,
  },
  errorBox: {
    background: "rgba(220,53,69,0.1)",
    border: "1px solid rgba(220,53,69,0.3)",
    color: "#f87171",
    padding: "12px 16px",
    marginBottom: 20,
    fontSize: 13,
  },
  successBox: {
    background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.3)",
    color: "#34d399",
    padding: "12px 16px",
    marginBottom: 20,
    fontSize: 13,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
  },
  label: {
    fontSize: 11,
    color: "#6b7fa3",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  inputWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    background: "#0d1117",
    border: "1px solid #1a2540",
  },
  inputIcon: {
    padding: "0 14px",
    color: "#c8a96e",
    fontSize: 15,
    userSelect: "none",
  },
  input: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#e8dcc8",
    fontSize: 14,
    padding: "13px 0",
    fontFamily: "'Georgia', serif",
  },
  eyeBtn: {
    background: "none",
    border: "none",
    color: "#4a5568",
    cursor: "pointer",
    padding: "0 14px",
    fontSize: 18,
  },
  strengthBar: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  strengthSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    transition: "background 0.3s",
  },
  strengthLabel: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  },
  submitBtn: {
    background: "linear-gradient(135deg, #c8a96e, #a07840)",
    border: "none",
    color: "#0a0a0f",
    padding: "15px",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 3,
    textTransform: "uppercase",
    cursor: "pointer",
    marginTop: 6,
    fontFamily: "'Georgia', serif",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    margin: "24px 0",
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: "#1a2540",
    display: "block",
  },
  dividerText: {
    color: "#4a5568",
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  },
  switchBtn: {
    width: "100%",
    background: "transparent",
    border: "1px solid #1a2540",
    color: "#c8a96e",
    padding: "13px",
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    cursor: "pointer",
    fontFamily: "'Georgia', serif",
  },
};