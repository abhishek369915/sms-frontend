import { useState, useRef, useEffect } from "react";

const GEMINI_API_KEY = "AIzaSyDR_sUji2AFfCCniJJetHb7ED8epZ_Xwy0";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const SCHOOL_CONTEXT = `You are the official AI assistant for Standard High School, Hyderabad, Telangana, India.

About the school:
- Name: Standard High School
- Established: 1985
- Affiliation: CBSE
- Location: 123 Education Street, Hyderabad, Telangana 500001
- Phone: +91 98765 43210
- Email: info@standardhigh.edu
- Admissions email: admissions@standardhigh.edu

You help with:
- Admissions process and document requirements
- Fee structure information
- School timings (8 AM to 4 PM, Mon to Sat)
- Grades offered: Grade 1 to Grade 12
- Facilities: labs, library, sports, transport
- CBSE curriculum
- Extracurricular activities
- Contact and location details

Admissions steps: 1. Online application form 2. Submit documents (Birth certificate, mark sheets, TC, Aadhar, photos) 3. Entrance test 4. Parent interview 5. Confirmation

Keep responses short, friendly and helpful. Use bullet points. Max 120 words.
For personal student records, direct users to contact the school.`;

export default function ChatBot() {
  const [open,    setOpen]    = useState(false);
  const [msgs,    setMsgs]    = useState([
    { role: "assistant", content: "Hello! 👋 I'm the Standard High School assistant. Ask me about admissions, fees, timings, facilities, or anything about our school!" }
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [msgs, open]);

  const send = async (text) => {
    const userMsg = (text || input).trim();
    if (!userMsg || loading) return;
    setInput(""); setError("");

    const newMsgs = [...msgs, { role: "user", content: userMsg }];
    setMsgs(newMsgs);
    setLoading(true);

    try {
      const contents = newMsgs.map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const res = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SCHOOL_CONTEXT }] },
          contents,
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "API error");

      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text
        || "Sorry, I couldn't process that. Please call +91 98765 43210.";

      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setError("Connection issue. Please try again.");
      setMsgs(prev => prev.slice(0, -1));
      setInput(userMsg);
    } finally {
      setLoading(false);
    }
  };

  const QUICK = ["How to apply for admission?", "What grades do you offer?", "School timings?", "Tell me about facilities"];

  return (
    <>
      <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 1000 }}>
        {!open && (
          <button style={s.toggle} onClick={() => setOpen(true)}>
            <span>💬</span>
            <span style={{ letterSpacing: 2, textTransform: "uppercase", fontSize: 11 }}>Ask Us</span>
          </button>
        )}
      </div>

      {open && (
        <div style={s.window}>
          {/* Header */}
          <div style={s.header}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={s.avatar}>⬡</div>
              <div>
                <p style={{ color: "#e8dcc8", fontSize: 13, margin: 0, fontFamily: "'Georgia',serif" }}>School Assistant</p>
                <p style={{ color: "#34d399", fontSize: 10, margin: 0, letterSpacing: 1 }}>● Online</p>
              </div>
            </div>
            <button style={s.closeBtn} onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Messages */}
          <div style={s.msgs}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
                {m.role === "assistant" && <div style={s.msgAvatar}>⬡</div>}
                <div style={{ ...s.bubble, ...(m.role === "user" ? s.userB : s.botB), maxWidth: "82%" }}>
                  <p style={{ color: "#e8dcc8", fontSize: 13, margin: 0, lineHeight: 1.7, fontFamily: "'Georgia',serif", whiteSpace: "pre-wrap" }}>{m.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 12 }}>
                <div style={s.msgAvatar}>⬡</div>
                <div style={{ ...s.bubble, ...s.botB }}>
                  <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "2px 0" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#c8a96e", animation: `db 1.2s ${i*0.2}s ease-in-out infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            {error && <p style={{ color: "#f87171", fontSize: 11, textAlign: "center" }}>{error}</p>}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          {msgs.length <= 2 && (
            <div style={s.quick}>
              {QUICK.map((q, i) => (
                <button key={i} style={s.qBtn} onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={s.inputRow}>
            <textarea ref={inputRef} style={s.input} placeholder="Ask a question..." value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              rows={1} />
            <button style={{ ...s.sendBtn, opacity: (!input.trim() || loading) ? 0.4 : 1 }}
              onClick={() => send()} disabled={!input.trim() || loading}>→</button>
          </div>
          <p style={{ color: "#1a2540", fontSize: 9, textAlign: "center", padding: "4px 0 8px", margin: 0, fontFamily: "'Georgia',serif", letterSpacing: 1 }}>
            Powered by Gemini AI · Standard High School
          </p>
        </div>
      )}

      <style>{`@keyframes db { 0%,80%,100%{transform:translateY(0);opacity:.5} 40%{transform:translateY(-6px);opacity:1} }`}</style>
    </>
  );
}

const s = {
  toggle: { display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 20px", fontWeight: 700, cursor: "pointer", fontFamily: "'Georgia',serif", boxShadow: "0 4px 20px rgba(200,169,110,0.35)" },
  window: { position: "fixed", bottom: 28, right: 28, width: 360, height: 540, background: "#0d1117", border: "1px solid #1a2540", display: "flex", flexDirection: "column", zIndex: 1000, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "1px solid #1a2540", background: "#080c14", flexShrink: 0 },
  avatar: { width: 32, height: 32, background: "linear-gradient(135deg,#1a2540,#0d1929)", border: "1px solid #c8a96e", display: "flex", alignItems: "center", justifyContent: "center", color: "#c8a96e", fontSize: 14, flexShrink: 0 },
  closeBtn: { background: "none", border: "none", color: "#4a5568", fontSize: 16, cursor: "pointer" },
  msgs: { flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column" },
  msgAvatar: { width: 24, height: 24, background: "#1a2540", border: "1px solid #c8a96e", display: "flex", alignItems: "center", justifyContent: "center", color: "#c8a96e", fontSize: 10, flexShrink: 0, marginRight: 8, marginTop: 2 },
  bubble: { padding: "10px 14px" },
  botB: { background: "#0a0a0f", border: "1px solid #1a2540" },
  userB: { background: "rgba(200,169,110,0.12)", border: "1px solid rgba(200,169,110,0.3)" },
  quick: { padding: "8px 12px", borderTop: "1px solid #1a2540", display: "flex", flexWrap: "wrap", gap: 6, flexShrink: 0 },
  qBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "5px 10px", fontSize: 10, cursor: "pointer", fontFamily: "'Georgia',serif" },
  inputRow: { display: "flex", gap: 8, padding: "10px 12px", borderTop: "1px solid #1a2540", flexShrink: 0 },
  input: { flex: 1, background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", resize: "none" },
  sendBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "10px 16px", fontSize: 16, fontWeight: 700, cursor: "pointer", flexShrink: 0 },
};