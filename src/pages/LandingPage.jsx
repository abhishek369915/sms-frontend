import { useState, useEffect, useRef } from "react";
import { landingService } from "../services/landingService";

export default function LandingPage({ onEnterSMS, onApply, onStudentPortal, onParentPortal }) {
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [activeNav,   setActiveNav]   = useState("home");
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [cursor,      setCursor]      = useState({ x: -100, y: -100 });
  const [cursorBig,   setCursorBig]   = useState({ x: -100, y: -100 });
  const [cursorHover, setCursorHover] = useState(false);
  const [galTab,      setGalTab]      = useState("ALL");
  const [scrolled,    setScrolled]    = useState(false);
  const bigRef = useRef({ x: -100, y: -100 });

  // Custom cursor
  useEffect(() => {
    const move = (e) => {
      setCursor({ x: e.clientX, y: e.clientY });
      bigRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", move);
    let raf;
    const lerp = (a, b, t) => a + (b - a) * t;
    const animate = () => {
      setCursorBig(prev => ({
        x: lerp(prev.x, bigRef.current.x, 0.1),
        y: lerp(prev.y, bigRef.current.y, 0.1),
      }));
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);

  // Scroll nav highlight
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    landingService.getPageData()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setActiveNav(id); setMenuOpen(false);
  };

  const addHover = () => setCursorHover(true);
  const rmHover  = () => setCursorHover(false);

  if (loading) return (
    <div style={{ background: "#0a0a0f", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, color: "#c8a96e", marginBottom: 16 }}>⬡</div>
        <p style={{ color: "#c8a96e", fontSize: 12, letterSpacing: 4, fontFamily: "'Georgia',serif" }}>LOADING...</p>
      </div>
    </div>
  );

  const hero         = data?.hero         || {};
  const about        = data?.about        || {};
  const stats        = data?.stats        || {};
  const events       = data?.events       || [];
  const announcements= data?.announcements|| [];
  const gallery      = data?.gallery      || [];
  const admissions   = data?.admissions   || {};
  const contact      = data?.contact      || {};

  const galCategories = ["ALL", ...new Set(gallery.map(g => g.imageCategory).filter(Boolean))];
  const filteredGal   = galTab === "ALL" ? gallery : gallery.filter(g => g.imageCategory === galTab);

  return (
    <div style={{ background: "#0a0a0f", color: "#e8dcc8", fontFamily: "'Georgia', serif", cursor: "none", overflowX: "hidden" }}>

      {/* ── Custom Cursor ── */}
      <div style={{ position: "fixed", left: cursor.x - 5, top: cursor.y - 5, width: 10, height: 10, background: "#c8a96e", borderRadius: "50%", pointerEvents: "none", zIndex: 9999, transition: "transform 0.1s", transform: cursorHover ? "scale(2)" : "scale(1)" }} />
      <div style={{ position: "fixed", left: cursorBig.x - 20, top: cursorBig.y - 20, width: 40, height: 40, border: `1.5px solid ${cursorHover ? "#c8a96e" : "rgba(200,169,110,0.4)"}`, borderRadius: "50%", pointerEvents: "none", zIndex: 9998, transition: "border-color 0.3s, transform 0.3s", transform: cursorHover ? "scale(1.5)" : "scale(1)" }} />

      {/* ── Navbar ── */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: scrolled ? "14px 48px" : "22px 48px", background: scrolled ? "rgba(10,10,15,0.97)" : "transparent", borderBottom: scrolled ? "1px solid #1a2540" : "none", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "all 0.4s" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }} onMouseEnter={addHover} onMouseLeave={rmHover}>
          <span style={{ fontSize: 22, color: "#c8a96e" }}>⬡</span>
          <div>
            <p style={{ margin: 0, fontSize: 14, color: "#e8dcc8", letterSpacing: 3, textTransform: "uppercase" }}>Abhishek High</p>
            <p style={{ margin: 0, fontSize: 9, color: "#c8a96e", letterSpacing: 2 }}>SCHOOL · EST. 1985</p>
          </div>
        </div>

        {/* Desktop nav */}
        <div style={{ display: "flex", gap: 32, alignItems: "center" }} className="desktop-nav">
          {["home","about","events","gallery","admissions","contact"].map(item => (
            <button key={item} style={{ background: "none", border: "none", color: activeNav === item ? "#c8a96e" : "#6b7fa3", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif", borderBottom: activeNav === item ? "1px solid #c8a96e" : "1px solid transparent", paddingBottom: 2 }}
              onClick={() => scrollTo(item)} onMouseEnter={addHover} onMouseLeave={rmHover}>
              {item}
            </button>
          ))}
          <button style={{ background: "transparent", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "8px 16px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
            onClick={onStudentPortal} onMouseEnter={addHover} onMouseLeave={rmHover}>
            Student Portal
          </button>
          <button style={{ background: "transparent", border: "1px solid rgba(107,127,163,0.3)", color: "#6b7fa3", padding: "8px 16px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
            onClick={onParentPortal} onMouseEnter={addHover} onMouseLeave={rmHover}>
            Parent Portal
          </button>
          <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "10px 20px", fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
            onClick={onEnterSMS} onMouseEnter={addHover} onMouseLeave={rmHover}>
            Staff Login →
          </button>
        </div>

        {/* Mobile hamburger */}
        <button style={{ display: "none", background: "none", border: "1px solid #1a2540", color: "#c8a96e", padding: "8px 12px", fontSize: 16, cursor: "none", fontFamily: "'Georgia',serif" }} className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)} onMouseEnter={addHover} onMouseLeave={rmHover}>
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "#0a0a0f", zIndex: 99, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 }}>
          {["home","about","events","gallery","admissions","contact"].map(item => (
            <button key={item} style={{ background: "none", border: "none", color: "#e8dcc8", fontSize: 18, letterSpacing: 4, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
              onClick={() => scrollTo(item)}>{item}</button>
          ))}
          <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "14px 32px", fontSize: 12, fontWeight: 700, letterSpacing: 2, cursor: "none", fontFamily: "'Georgia',serif", marginTop: 16 }}
            onClick={onEnterSMS}>Staff Login →</button>
        </div>
      )}

      {/* ── HERO ── */}
      <section id="home" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", padding: "0 48px" }}>
        {/* Background grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(200,169,110,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(200,169,110,0.03) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(200,169,110,0.06) 0%, transparent 70%)" }} />

        <div style={{ textAlign: "center", position: "relative", zIndex: 1, maxWidth: 900 }}>
          <p style={{ color: "#c8a96e", fontSize: 11, letterSpacing: 6, textTransform: "uppercase", margin: "0 0 24px" }}>Welcome to</p>
          <h1 style={{ fontSize: "clamp(36px, 7vw, 88px)", fontWeight: 400, color: "#e8dcc8", margin: "0 0 8px", lineHeight: 1.1, letterSpacing: 2 }}>
            {hero.heroTagline || "Abhishek High School"}
          </h1>
          <div style={{ width: 80, height: 1, background: "linear-gradient(90deg,transparent,#c8a96e,transparent)", margin: "24px auto" }} />
          <p style={{ fontSize: "clamp(14px,2vw,18px)", color: "#6b7fa3", lineHeight: 1.8, margin: "0 0 48px", maxWidth: 600, marginLeft: "auto", marginRight: "auto" }}>
            {hero.heroSubtitle || "Shaping minds, building futures. Excellence in education since 1985."}
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "16px 36px", fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
              onClick={onApply || (() => scrollTo("admissions"))} onMouseEnter={addHover} onMouseLeave={rmHover}>
              {hero.heroCta || "Apply for Admission"} →
            </button>
            <button style={{ background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "16px 36px", fontSize: 12, letterSpacing: 3, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
              onClick={onStudentPortal} onMouseEnter={addHover} onMouseLeave={rmHover}>
              Student Portal
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <p style={{ color: "#2a3a5a", fontSize: 9, letterSpacing: 3, textTransform: "uppercase", margin: 0 }}>Scroll</p>
          <div style={{ width: 1, height: 40, background: "linear-gradient(180deg,#c8a96e,transparent)" }} />
        </div>
      </section>

      {/* ── STATS BAND ── */}
      <section style={{ borderTop: "1px solid #1a2540", borderBottom: "1px solid #1a2540", background: "#0d1117", padding: "40px 48px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 0, maxWidth: 1200, margin: "0 auto" }}>
          {[
            { label: "Active Students",    value: stats.students || "500+",   icon: "◈" },
            { label: "Expert Teachers",    value: stats.teachers || "50+",    icon: "◎" },
            { label: "Classes",            value: stats.classes  || "30+",    icon: "▣" },
            { label: "Years of Excellence",value: `${stats.yearsEstablished || 40}+`, icon: "✦" },
          ].map((st, i) => (
            <div key={i} style={{ textAlign: "center", padding: "20px", borderRight: i < 3 ? "1px solid #1a2540" : "none" }} onMouseEnter={addHover} onMouseLeave={rmHover}>
              <span style={{ fontSize: 24, color: "#c8a96e" }}>{st.icon}</span>
              <p style={{ fontSize: "clamp(28px,3vw,44px)", color: "#e8dcc8", margin: "8px 0 4px", fontWeight: 400 }}>{st.value}</p>
              <p style={{ fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>{st.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" style={{ padding: "100px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          <div>
            <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 16px" }}>Who We Are</p>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 400, color: "#e8dcc8", margin: "0 0 24px", lineHeight: 1.3 }}>
              {about.aboutTitle || "About Abhishek High School"}
            </h2>
            <div style={{ width: 40, height: 1, background: "#c8a96e", marginBottom: 24 }} />
            <p style={{ color: "#6b7fa3", lineHeight: 1.9, fontSize: 15, margin: "0 0 32px" }}>
              {about.aboutBody || "We are a premier educational institution committed to academic excellence, character development, and holistic growth."}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {(about.aboutHighlights || ["Est. 1985","CBSE Affiliated","Award Winning Faculty","Modern Infrastructure"]).map((h, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                  <span style={{ color: "#c8a96e", fontSize: 12 }}>✦</span>
                  <span style={{ color: "#6b7fa3", fontSize: 13 }}>{h}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "48px", position: "relative" }}>
              <div style={{ position: "absolute", top: -12, left: -12, width: 60, height: 60, border: "1px solid #c8a96e", opacity: 0.3 }} />
              <div style={{ position: "absolute", bottom: -12, right: -12, width: 60, height: 60, border: "1px solid #c8a96e", opacity: 0.3 }} />
              <p style={{ fontSize: 60, color: "#c8a96e", margin: "0 0 16px", opacity: 0.3, lineHeight: 1 }}>"</p>
              <p style={{ color: "#e8dcc8", fontSize: 18, lineHeight: 1.8, margin: "0 0 24px", fontStyle: "italic" }}>
                Education is not the filling of a pail, but the lighting of a fire.
              </p>
              <p style={{ color: "#c8a96e", fontSize: 11, letterSpacing: 2, margin: 0 }}>— Our Philosophy</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── ANNOUNCEMENTS ── */}
      {announcements.length > 0 && (
        <section style={{ background: "#0d1117", borderTop: "1px solid #1a2540", borderBottom: "1px solid #1a2540", padding: "60px 48px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32 }}>
              <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: 0 }}>◬ Latest Announcements</p>
              <div style={{ flex: 1, height: 1, background: "#1a2540" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {announcements.map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 20, alignItems: "flex-start", padding: "16px 0", borderBottom: "1px solid #1a2540" }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                  <span style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 1, flexShrink: 0, marginTop: 2 }}>{a.date || "—"}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: "#e8dcc8", fontSize: 14, margin: "0 0 4px" }}>{a.title}</p>
                    {a.description && <p style={{ color: "#4a5568", fontSize: 12, margin: 0 }}>{a.description}</p>}
                  </div>
                  {a.priority === "HIGH" && <span style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "2px 10px", fontSize: 9, letterSpacing: 1, flexShrink: 0 }}>URGENT</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── EVENTS ── */}
      <section id="events" style={{ padding: "100px 48px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 16px" }}>School Life</p>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 400, color: "#e8dcc8", margin: 0 }}>Upcoming Events</h2>
          </div>
          {events.length === 0 ? (
            <p style={{ textAlign: "center", color: "#2a3a5a", fontSize: 14 }}>No upcoming events. Check back soon!</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
              {events.map((ev, i) => {
                const colors = { SPORTS: "#34d399", CULTURAL: "#a78bfa", ACADEMIC: "#c8a96e", EXAM: "#f87171", HOLIDAY: "#fbbf24" };
                const col = colors[ev.eventType] || "#6b7fa3";
                return (
                  <div key={i} style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "28px", position: "relative", overflow: "hidden" }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                    <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: col }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <span style={{ background: `${col}18`, color: col, padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: `1px solid ${col}44` }}>{ev.eventType || "EVENT"}</span>
                      <span style={{ color: "#4a5568", fontSize: 11 }}>{ev.date || ""}</span>
                    </div>
                    <h3 style={{ color: "#e8dcc8", fontSize: 16, fontWeight: 400, margin: "0 0 8px" }}>{ev.title}</h3>
                    {ev.description && <p style={{ color: "#4a5568", fontSize: 12, margin: 0, lineHeight: 1.6 }}>{ev.description}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section id="gallery" style={{ background: "#0d1117", borderTop: "1px solid #1a2540", padding: "100px 48px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 16px" }}>Moments</p>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 400, color: "#e8dcc8", margin: "0 0 32px" }}>School Gallery</h2>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              {galCategories.map(cat => (
                <button key={cat} style={{ background: galTab === cat ? "rgba(200,169,110,0.15)" : "transparent", border: `1px solid ${galTab === cat ? "#c8a96e" : "#1a2540"}`, color: galTab === cat ? "#c8a96e" : "#4a5568", padding: "8px 20px", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif" }}
                  onClick={() => setGalTab(cat)} onMouseEnter={addHover} onMouseLeave={rmHover}>{cat}</button>
              ))}
            </div>
          </div>
          {filteredGal.length === 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4 }}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i} style={{ background: "#0a0a0f", border: "1px solid #1a2540", aspectRatio: "4/3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ color: "#1a2540", fontSize: 24 }}>⊞</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4 }}>
              {filteredGal.map((g, i) => (
                <div key={i} style={{ position: "relative", aspectRatio: "4/3", overflow: "hidden", background: "#0a0a0f", border: "1px solid #1a2540" }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                  {g.imageUrl
                    ? <img src={g.imageUrl} alt={g.imageCaption} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.85)" }} />
                    : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ color: "#1a2540", fontSize: 32 }}>⊞</span></div>
                  }
                  {g.imageCaption && (
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent,rgba(10,10,15,0.9))", padding: "20px 16px 12px" }}>
                      <p style={{ color: "#e8dcc8", fontSize: 12, margin: 0 }}>{g.imageCaption}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── ADMISSIONS ── */}
      <section id="admissions" style={{ padding: "100px 48px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            <div>
              <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 16px" }}>Join Us</p>
              <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 400, color: "#e8dcc8", margin: "0 0 24px", lineHeight: 1.3 }}>
                {admissions.admissionsTitle || "Join Abhishek High School"}
              </h2>
              <div style={{ width: 40, height: 1, background: "#c8a96e", marginBottom: 24 }} />
              <p style={{ color: "#6b7fa3", lineHeight: 1.9, fontSize: 15, margin: "0 0 32px" }}>
                {admissions.admissionsBody || "We welcome students eager to learn and grow."}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(admissions.admissionsSteps || ["Fill Application","Submit Documents","Assessment","Interview","Confirmation"]).map((step, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 16 }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                    <div style={{ width: 32, height: 32, border: "1px solid #c8a96e", display: "flex", alignItems: "center", justifyContent: "center", color: "#c8a96e", fontSize: 12, flexShrink: 0 }}>{i + 1}</div>
                    <span style={{ color: "#6b7fa3", fontSize: 14 }}>{step}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: "#0d1117", border: "1px solid #1a2540", padding: "48px" }}>
              <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 28px" }}>Get In Touch</p>
              {admissions.admissionsDeadline && (
                <div style={{ background: "rgba(200,169,110,0.05)", border: "1px solid rgba(200,169,110,0.2)", padding: "16px", marginBottom: 24 }}>
                  <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 2, margin: "0 0 4px" }}>APPLICATION DEADLINE</p>
                  <p style={{ color: "#e8dcc8", fontSize: 16, margin: 0 }}>{admissions.admissionsDeadline}</p>
                </div>
              )}
              {[
                { icon: "✉", label: "Email", value: admissions.admissionsContactEmail || "admissions@Abhishekhigh.edu" },
                { icon: "☎", label: "Phone", value: admissions.admissionsContactPhone || "+91 98765 43210" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 20 }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                  <span style={{ color: "#c8a96e", fontSize: 16, marginTop: 2 }}>{item.icon}</span>
                  <div>
                    <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 4px" }}>{item.label}</p>
                    <p style={{ color: "#e8dcc8", fontSize: 14, margin: 0 }}>{item.value}</p>
                  </div>
                </div>
              ))}
              <button style={{ background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "14px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "none", fontFamily: "'Georgia',serif", width: "100%", marginTop: 8 }}
                onClick={onApply} onMouseEnter={addHover} onMouseLeave={rmHover}>
                Apply Now →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" style={{ background: "#0d1117", borderTop: "1px solid #1a2540", padding: "100px 48px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 4, textTransform: "uppercase", margin: "0 0 16px" }}>Find Us</p>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 400, color: "#e8dcc8", margin: 0 }}>Contact & Location</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              {[
                { icon: "◎", label: "Address",  value: contact.contactAddress || "123 Education Street, Hyderabad, Telangana 500001" },
                { icon: "☎", label: "Phone",    value: contact.contactPhone   || "+91 98765 43210" },
                { icon: "✉", label: "Email",    value: contact.contactEmail   || "info@Abhishekhigh.edu" },
                { icon: "⊞", label: "Website",  value: contact.contactWebsite || "www.Abhishekhigh.edu" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 20, alignItems: "flex-start" }} onMouseEnter={addHover} onMouseLeave={rmHover}>
                  <div style={{ width: 44, height: 44, border: "1px solid #1a2540", display: "flex", alignItems: "center", justifyContent: "center", color: "#c8a96e", fontSize: 16, flexShrink: 0 }}>{item.icon}</div>
                  <div>
                    <p style={{ color: "#4a5568", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", margin: "0 0 4px" }}>{item.label}</p>
                    <p style={{ color: "#e8dcc8", fontSize: 14, margin: 0, lineHeight: 1.6 }}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Map placeholder */}
            <div style={{ background: "#0a0a0f", border: "1px solid #1a2540", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 300, position: "relative", overflow: "hidden" }}>
              {contact.contactMapEmbedUrl ? (
                <iframe src={contact.contactMapEmbedUrl} width="100%" height="100%" style={{ border: 0, minHeight: 300 }} allowFullScreen loading="lazy" title="School Location" />
              ) : (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 48, color: "#1a2540", marginBottom: 16 }}>◎</div>
                  <p style={{ color: "#2a3a5a", fontSize: 12, letterSpacing: 2, textTransform: "uppercase" }}>Map Embed Here</p>
                  <p style={{ color: "#1a2540", fontSize: 11 }}>Set via Admin Panel</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: "#080c14", borderTop: "1px solid #1a2540", padding: "40px 48px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20, color: "#c8a96e" }}>⬡</span>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: "#e8dcc8", letterSpacing: 3 }}>Abhishek HIGH SCHOOL</p>
              <p style={{ margin: 0, fontSize: 9, color: "#4a5568", letterSpacing: 2 }}>EST. 1985 · EXCELLENCE IN EDUCATION</p>
            </div>
          </div>
          <p style={{ color: "#2a3a5a", fontSize: 11, margin: 0 }}>© {new Date().getFullYear()} Abhishek High School. All rights reserved.</p>
          <button style={{ background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "8px 16px", fontSize: 10, letterSpacing: 2, cursor: "none", fontFamily: "'Georgia',serif" }}
            onClick={onEnterSMS} onMouseEnter={addHover} onMouseLeave={rmHover}>Staff Login</button>
        </div>
      </footer>

      <style>{`
        * { cursor: none !important; }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger { display: block !important; }
          section { padding-left: 24px !important; padding-right: 24px !important; }
          nav { padding-left: 24px !important; padding-right: 24px !important; }
          [style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; gap: 40px !important; }
          [style*="grid-template-columns: repeat(3"] { grid-template-columns: 1fr !important; }
          [style*="grid-template-columns: repeat(4"] { grid-template-columns: repeat(2,1fr) !important; }
          footer > div { flex-direction: column; text-align: center; }
        }
        @media (max-width: 480px) {
          [style*="grid-template-columns: repeat(2"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}