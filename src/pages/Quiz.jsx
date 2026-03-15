import { useState, useEffect, useCallback, useRef } from "react";
import { quizService } from "../services/day5Services";

const EMPTY_QUIZ = {
  title: "", description: "", className: "", grade: "", subjectName: "",
  teacherName: "", duration: 30, totalMarks: 10, passingMarks: 5,
  academicYear: "2025-2026", status: "DRAFT",
  questions: [],
};

const EMPTY_Q = { questionText: "", questionType: "MCQ", options: ["", "", "", ""], correctAnswer: "", marks: 1 };

export default function Quiz() {
  const [quizzes, setQuizzes]   = useState([]);
  const [stats, setStats]       = useState({});
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("list"); // list | create | take | results
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState(EMPTY_QUIZ);
  const [toast, setToast]       = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving]     = useState(false);

  // Take quiz state
  const [activeQuiz, setActiveQuiz]   = useState(null);
  const [answers, setAnswers]         = useState({});
  const [timeLeft, setTimeLeft]       = useState(0);
  const [quizResult, setQuizResult]   = useState(null);
  const [submitting, setSubmitting]   = useState(false);
  const timerRef = useRef(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([quizService.getAll(), quizService.getStats()]);
      setQuizzes(data); setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Timer countdown
  useEffect(() => {
    if (tab === "take" && activeQuiz && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); handleSubmitQuiz(); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [tab, activeQuiz]);

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setAnswers({});
    setQuizResult(null);
    setTimeLeft(quiz.duration * 60);
    setTab("take");
  };

  const handleSubmitQuiz = async () => {
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const submission = {
        studentId: "current-user",
        studentName: localStorage.getItem("sms_username") || "Student",
        answers: Object.entries(answers).map(([qIdx, answer]) => ({ questionIndex: parseInt(qIdx), answer })),
      };
      const result = await quizService.submit(activeQuiz.id, submission);
      setQuizResult(result);
      setTab("results");
    } catch (err) {
      // Auto-grade locally if API fails
      let score = 0;
      (activeQuiz.questions || []).forEach((q, i) => {
        if (answers[i] === q.correctAnswer) score += (q.marks || 1);
      });
      const pct = Math.round((score / activeQuiz.totalMarks) * 100);
      setQuizResult({ score, totalMarks: activeQuiz.totalMarks, percentage: pct, passed: score >= activeQuiz.passingMarks, answers });
      setTab("results");
    }
    setSubmitting(false);
  };

  const openAdd = () => { setForm({ ...EMPTY_QUIZ, questions: [] }); setEditItem(null); setFormError(""); setShowForm(true); };
  const openEdit = (q) => { setForm({ ...q, grade: q.grade?.toString() }); setEditItem(q); setFormError(""); setShowForm(true); };

  const addQuestion = () => setForm(prev => ({ ...prev, questions: [...prev.questions, { ...EMPTY_Q, options: ["", "", "", ""] }] }));
  const removeQuestion = (i) => setForm(prev => ({ ...prev, questions: prev.questions.filter((_, idx) => idx !== i) }));
  const updateQuestion = (i, field, value) => {
    const questions = [...form.questions];
    questions[i] = { ...questions[i], [field]: value };
    setForm(prev => ({ ...prev, questions }));
  };
  const updateOption = (qi, oi, value) => {
    const questions = [...form.questions];
    const opts = [...questions[qi].options];
    opts[oi] = value;
    questions[qi] = { ...questions[qi], options: opts };
    setForm(prev => ({ ...prev, questions }));
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setFormError("");
    try {
      const payload = { ...form, grade: parseInt(form.grade) || 0, duration: parseInt(form.duration) || 30, totalMarks: parseInt(form.totalMarks) || 10, passingMarks: parseInt(form.passingMarks) || 5 };
      if (editItem) await quizService.update(editItem.id, payload);
      else await quizService.create(payload);
      showToast(editItem ? "Quiz updated!" : "Quiz created!"); setShowForm(false); load();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await quizService.delete(deleteId); showToast("Quiz deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const formatTime = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  const STATUS_COLORS = {
    DRAFT:     { bg: "rgba(107,127,163,0.1)", color: "#6b7fa3", border: "rgba(107,127,163,0.3)" },
    PUBLISHED: { bg: "rgba(16,185,129,0.1)",  color: "#34d399", border: "rgba(16,185,129,0.3)" },
    CLOSED:    { bg: "rgba(239,68,68,0.1)",   color: "#f87171", border: "rgba(239,68,68,0.3)"  },
  };

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      {/* ── TAKE QUIZ ─────────────────────────────────────────────────────────── */}
      {tab === "take" && activeQuiz && (
        <div style={s.quizTake}>
          <div style={s.quizHeader}>
            <div>
              <p style={s.meta}>{activeQuiz.subjectName} · {activeQuiz.className}</p>
              <h2 style={s.quizTitle}>{activeQuiz.title}</h2>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ ...s.timer, color: timeLeft < 60 ? "#f87171" : "#c8a96e" }}>{formatTime(timeLeft)}</div>
              <p style={{ color: "#4a5568", fontSize: 11, margin: "4px 0 0" }}>{Object.keys(answers).length}/{activeQuiz.questions?.length} answered</p>
            </div>
          </div>

          <div style={s.questionsWrap}>
            {(activeQuiz.questions || []).map((q, qi) => (
              <div key={qi} style={s.questionCard}>
                <div style={s.questionTop}>
                  <span style={s.questionNum}>Q{qi + 1}</span>
                  <span style={s.questionMarks}>{q.marks || 1} mark{q.marks > 1 ? "s" : ""}</span>
                </div>
                <p style={s.questionText}>{q.questionText}</p>

                {q.questionType === "MCQ" ? (
                  <div style={s.optionsGrid}>
                    {(q.options || []).filter(o => o).map((opt, oi) => (
                      <button key={oi} style={{ ...s.optionBtn, ...(answers[qi] === opt ? s.optionSelected : {}) }}
                        onClick={() => setAnswers(prev => ({ ...prev, [qi]: opt }))}>
                        <span style={s.optionLabel}>{String.fromCharCode(65 + oi)}</span>
                        <span style={s.optionText}>{opt}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <input style={s.answerInput} placeholder="Type your answer..."
                    value={answers[qi] || ""}
                    onChange={e => setAnswers(prev => ({ ...prev, [qi]: e.target.value }))} />
                )}
              </div>
            ))}
          </div>

          <div style={s.quizFooter}>
            <button style={s.cancelBtn} onClick={() => { clearInterval(timerRef.current); setTab("list"); }}>Exit Quiz</button>
            <button style={s.saveBtn} onClick={handleSubmitQuiz} disabled={submitting}>
              {submitting ? "Grading..." : "Submit Quiz →"}
            </button>
          </div>
        </div>
      )}

      {/* ── RESULTS ───────────────────────────────────────────────────────────── */}
      {tab === "results" && quizResult && activeQuiz && (
        <div style={s.resultsWrap}>
          <div style={s.resultCard}>
            <p style={s.meta}>QUIZ RESULT</p>
            <h2 style={s.quizTitle}>{activeQuiz.title}</h2>
            <div style={s.scoreBox}>
              <div style={{ ...s.scoreBig, color: quizResult.passed ? "#34d399" : "#f87171" }}>{quizResult.score}/{quizResult.totalMarks}</div>
              <div style={{ ...s.scorePct, color: quizResult.passed ? "#34d399" : "#f87171" }}>{quizResult.percentage}%</div>
              <div style={{ ...s.scoreResult, color: quizResult.passed ? "#34d399" : "#f87171" }}>
                {quizResult.passed ? "✓ PASSED" : "✗ FAILED"}
              </div>
            </div>
            {/* Answer review */}
            <div style={{ marginTop: 28 }}>
              <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Answer Review</p>
              {(activeQuiz.questions || []).map((q, qi) => {
                const userAns = answers[qi] || "—";
                const correct = userAns === q.correctAnswer;
                return (
                  <div key={qi} style={{ ...s.reviewItem, borderColor: correct ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)" }}>
                    <p style={{ color: "#e8dcc8", fontSize: 13, margin: "0 0 8px 0" }}><strong>Q{qi + 1}:</strong> {q.questionText}</p>
                    <p style={{ color: correct ? "#34d399" : "#f87171", fontSize: 12, margin: "0 0 4px 0" }}>Your answer: {userAns}</p>
                    {!correct && <p style={{ color: "#34d399", fontSize: 12, margin: 0 }}>Correct answer: {q.correctAnswer}</p>}
                  </div>
                );
              })}
            </div>
            <button style={{ ...s.saveBtn, marginTop: 24, width: "100%" }} onClick={() => { setTab("list"); setQuizResult(null); setActiveQuiz(null); }}>
              Back to Quizzes
            </button>
          </div>
        </div>
      )}

      {/* ── LIST ──────────────────────────────────────────────────────────────── */}
      {(tab === "list" || tab === "create") && (
        <>
          <div style={s.header}>
            <div>
              <p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p>
              <h1 style={s.title}>Quizzes & Tests</h1>
            </div>
            <button style={s.addBtn} onClick={openAdd}>+ Create Quiz</button>
          </div>

          <div style={s.statsRow}>
            {[
              { label: "Total",     value: stats.total     ?? "—", color: "#e8dcc8" },
              { label: "Published", value: stats.published ?? "—", color: "#34d399" },
              { label: "Draft",     value: stats.draft     ?? "—", color: "#6b7fa3" },
              { label: "Closed",    value: stats.closed    ?? "—", color: "#f87171" },
            ].map(st => (
              <div key={st.label} style={s.statCard}>
                <span style={{ ...s.statVal, color: st.color }}>{st.value}</span>
                <span style={s.statLbl}>{st.label}</span>
              </div>
            ))}
          </div>

          {loading ? (
            <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
          ) : quizzes.length === 0 ? (
            <div style={s.empty}><p style={s.emptyTxt}>No quizzes found</p></div>
          ) : (
            <div style={s.cardGrid}>
              {quizzes.map(q => {
                const sc = STATUS_COLORS[q.status] || STATUS_COLORS.DRAFT;
                return (
                  <div key={q.id} style={s.card}>
                    <div style={s.cardTop}>
                      <span style={s.quizCode}>{q.quizCode}</span>
                      <span style={{ ...s.badge, background: sc.bg, color: sc.color, borderColor: sc.border }}>{q.status}</span>
                    </div>
                    <h3 style={s.cardTitle}>{q.title}</h3>
                    <p style={s.cardSub}>{q.subjectName} · {q.className}</p>
                    <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                      <span style={s.quizMeta}>⏱ {q.duration} min</span>
                      <span style={s.quizMeta}>✦ {q.totalMarks} marks</span>
                      <span style={s.quizMeta}>? {q.questions?.length || 0} questions</span>
                    </div>
                    <div style={s.cardActions}>
                      {q.status === "PUBLISHED" && (
                        <button style={s.takeBtn} onClick={() => startQuiz(q)}>Take Quiz</button>
                      )}
                      <button style={s.editBtn} onClick={() => openEdit(q)}>Edit</button>
                      <button style={s.delBtn} onClick={() => setDeleteId(q.id)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{editItem ? "EDITING QUIZ" : "NEW QUIZ"}</p>
                <h2 style={s.modalTitle}>{editItem ? "Update Quiz" : "Create Quiz"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            {formError && <div style={s.errBox}>⚠ {formError}</div>}
            <form onSubmit={handleSave} style={s.form}>
              {/* Basic Info */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
                <div style={{ gridColumn: "1/-1" }}><FI label="Quiz Title" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required /></div>
                <FI label="Subject" value={form.subjectName} onChange={e => setForm(p => ({ ...p, subjectName: e.target.value }))} />
                <FI label="Class Name" value={form.className} onChange={e => setForm(p => ({ ...p, className: e.target.value }))} />
                <FI label="Duration (min)" type="number" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} />
                <FI label="Total Marks" type="number" value={form.totalMarks} onChange={e => setForm(p => ({ ...p, totalMarks: e.target.value }))} />
                <FI label="Passing Marks" type="number" value={form.passingMarks} onChange={e => setForm(p => ({ ...p, passingMarks: e.target.value }))} />
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Status</label>
                  <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }}
                    value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                    {["DRAFT","PUBLISHED","CLOSED"].map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              {/* Questions */}
              <div style={{ marginTop: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <p style={{ color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: 0 }}>Questions ({form.questions.length})</p>
                  <button type="button" style={{ ...s.editBtn, fontSize: 11 }} onClick={addQuestion}>+ Add Question</button>
                </div>
                {form.questions.map((q, qi) => (
                  <div key={qi} style={{ background: "#080c14", border: "1px solid #1a2540", padding: "20px", marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <span style={{ color: "#c8a96e", fontSize: 11, letterSpacing: 2 }}>Q{qi + 1}</span>
                      <button type="button" style={{ ...s.delBtn, padding: "4px 10px", fontSize: 10 }} onClick={() => removeQuestion(qi)}>Remove</button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 80px", gap: 12, marginBottom: 12 }}>
                      <FI label="Question" value={q.questionText} onChange={e => updateQuestion(qi, "questionText", e.target.value)} required />
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Type</label>
                        <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 8px", fontSize: 12, fontFamily: "'Georgia', serif", outline: "none" }}
                          value={q.questionType} onChange={e => updateQuestion(qi, "questionType", e.target.value)}>
                          <option value="MCQ">MCQ</option>
                          <option value="SHORT_ANSWER">Short Answer</option>
                          <option value="TRUE_FALSE">True/False</option>
                        </select>
                      </div>
                      <FI label="Marks" type="number" value={q.marks} onChange={e => updateQuestion(qi, "marks", parseInt(e.target.value) || 1)} />
                    </div>
                    {q.questionType === "MCQ" && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                        {(q.options || ["","","",""]).map((opt, oi) => (
                          <div key={oi} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ color: "#4a5568", fontSize: 11, width: 16 }}>{String.fromCharCode(65+oi)}.</span>
                            <input style={{ flex: 1, background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "8px 10px", fontSize: 12, fontFamily: "'Georgia', serif", outline: "none" }}
                              value={opt} onChange={e => updateOption(qi, oi, e.target.value)} placeholder={`Option ${String.fromCharCode(65+oi)}`} />
                          </div>
                        ))}
                      </div>
                    )}
                    {q.questionType === "TRUE_FALSE" && (
                      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                        {["True","False"].map(o => (
                          <button key={o} type="button"
                            style={{ padding: "8px 20px", background: q.correctAnswer === o ? "rgba(200,169,110,0.15)" : "transparent", border: `1px solid ${q.correctAnswer === o ? "#c8a96e" : "#1a2540"}`, color: q.correctAnswer === o ? "#c8a96e" : "#4a5568", cursor: "pointer", fontSize: 12, fontFamily: "'Georgia', serif" }}
                            onClick={() => updateQuestion(qi, "correctAnswer", o)}>{o}</button>
                        ))}
                      </div>
                    )}
                    <FI label="Correct Answer" value={q.correctAnswer} onChange={e => updateQuestion(qi, "correctAnswer", e.target.value)} required />
                  </div>
                ))}
              </div>

              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update Quiz" : "Create Quiz"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Quiz?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px" }}>This cannot be undone.</p>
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
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 },
  card: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px", display: "flex", flexDirection: "column", gap: 10 },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  quizCode: { fontSize: 10, color: "#c8a96e", letterSpacing: 2, fontFamily: "monospace" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  cardTitle: { color: "#e8dcc8", fontSize: 16, fontWeight: 400, margin: 0 },
  cardSub: { color: "#6b7fa3", fontSize: 12, margin: 0 },
  quizMeta: { fontSize: 11, color: "#4a5568" },
  cardActions: { display: "flex", gap: 8, marginTop: 4, paddingTop: 12, borderTop: "1px solid #1a2540" },
  takeBtn: { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  // Take quiz
  quizTake: { maxWidth: 800, margin: "0 auto" },
  quizHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "20px 24px", background: "#0d1117", border: "1px solid #1a2540", marginBottom: 24 },
  quizTitle: { fontSize: 22, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  timer: { fontSize: 32, fontFamily: "monospace", fontWeight: 400 },
  questionsWrap: { display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 },
  questionCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "20px 24px" },
  questionTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  questionNum: { fontSize: 11, color: "#c8a96e", letterSpacing: 2, textTransform: "uppercase" },
  questionMarks: { fontSize: 11, color: "#4a5568" },
  questionText: { color: "#e8dcc8", fontSize: 15, margin: "0 0 16px 0", lineHeight: 1.6 },
  optionsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  optionBtn: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", cursor: "pointer", fontFamily: "'Georgia', serif", textAlign: "left" },
  optionSelected: { background: "rgba(200,169,110,0.1)", borderColor: "#c8a96e", color: "#e8dcc8" },
  optionLabel: { fontSize: 12, color: "#c8a96e", fontWeight: 700, width: 20, flexShrink: 0 },
  optionText: { fontSize: 13 },
  answerInput: { width: "100%", background: "#080c14", border: "1px solid #1a2540", color: "#e8dcc8", padding: "12px 16px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box" },
  quizFooter: { display: "flex", justifyContent: "space-between", padding: "20px 0" },
  // Results
  resultsWrap: { display: "flex", justifyContent: "center" },
  resultCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", maxWidth: 640, width: "100%" },
  scoreBox: { display: "flex", flexDirection: "column", alignItems: "center", padding: "32px", border: "1px solid #1a2540", margin: "20px 0" },
  scoreBig: { fontSize: 56, fontWeight: 400, lineHeight: 1 },
  scorePct: { fontSize: 20, margin: "8px 0 4px 0" },
  scoreResult: { fontSize: 14, letterSpacing: 3, textTransform: "uppercase" },
  reviewItem: { padding: "14px 16px", border: "1px solid", marginBottom: 8 },
  // Modal
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 760, maxHeight: "90vh", overflowY: "auto" },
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