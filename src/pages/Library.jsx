import { useState, useEffect, useCallback } from "react";
import { libraryService } from "../services/day5Services";
import { studentService } from "../services/apiServices";

const EMPTY_BOOK = { title: "", author: "", isbn: "", publisher: "", publishYear: "", category: "SCIENCE", language: "English", totalCopies: 1, location: "", description: "" };

export default function Library() {
  const [tab, setTab] = useState("books");
  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showBookForm, setShowBookForm] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [issueForm, setIssueForm] = useState({ bookId: "", studentId: "", studentName: "", studentRollId: "", className: "" });
  const [toast, setToast] = useState(null);
  const [saving, setSaving] = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, iss, stu, st] = await Promise.all([
        libraryService.getBooks({ search, category: filterCat }),
        libraryService.getIssues(filterStatus),
        studentService.getAll(),
        libraryService.getStats(),
      ]);
      setBooks(b); setIssues(iss); setStudents(stu); setStats(st);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  }, [search, filterCat, filterStatus]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const handleSaveBook = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...bookForm, totalCopies: parseInt(bookForm.totalCopies) || 1, publishYear: parseInt(bookForm.publishYear) || 0 };
      if (editBook) await libraryService.updateBook(editBook.id, payload);
      else await libraryService.addBook(payload);
      showToast(editBook ? "Book updated!" : "Book added!"); setShowBookForm(false); setEditBook(null); load();
    } catch (e) { showToast(e.message, "error"); }
    finally { setSaving(false); }
  };

  const handleIssue = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const student = students.find(s => s.id === issueForm.studentId);
      await libraryService.issueBook({
        bookId: issueForm.bookId,
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        studentRollId: student.studentId,
        className: student.className || "",
      });
      showToast("Book issued!"); setShowIssueForm(false); load();
    } catch (e) { showToast(e.message, "error"); }
    finally { setSaving(false); }
  };

  const handleReturn = async (issueId) => {
    try { await libraryService.returnBook(issueId); showToast("Book returned!"); load(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const handleDeleteBook = async () => {
    try { await libraryService.deleteBook(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (e) { showToast(e.message, "error"); }
  };

  const openEdit = (book) => { setBookForm({ ...book, totalCopies: book.totalCopies?.toString(), publishYear: book.publishYear?.toString() }); setEditBook(book); setShowBookForm(true); };
  const bf = (name) => (e) => setBookForm({ ...bookForm, [name]: e.target.value });

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}
      <div style={s.header}>
        <div><p style={s.meta}>SCHOOL MANAGEMENT SYSTEM</p><h1 style={s.title}>Library</h1></div>
        <div style={{ display: "flex", gap: 10 }}>
          {tab === "books" && <button style={s.addBtn} onClick={() => { setBookForm(EMPTY_BOOK); setEditBook(null); setShowBookForm(true); }}>+ Add Book</button>}
          {tab === "issues" && <button style={s.addBtn} onClick={() => setShowIssueForm(true)}>+ Issue Book</button>}
        </div>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[{ label: "Total Books", value: stats.totalBooks ?? "—", color: "#e8dcc8" }, { label: "Issued", value: stats.totalIssued ?? "—", color: "#c8a96e" }, { label: "Available", value: stats.available ?? "—", color: "#34d399" }, { label: "Overdue", value: stats.overdue ?? "—", color: "#f87171" }].map(st => (
          <div key={st.label} style={s.statCard}><span style={{ fontSize: 28, color: st.color }}>{st.value}</span><span style={s.statLbl}>{st.label}</span></div>
        ))}
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {[{ key: "books", label: "▣ Books" }, { key: "issues", label: "◈ Issued Books" }].map(t => (
          <button key={t.key} style={{ ...s.tabBtn, ...(tab === t.key ? s.tabActive : {}) }} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>

      {tab === "books" && (
        <>
          <div style={s.filters}>
            <div style={s.searchWrap}>
              <span style={s.searchIcon}>⌕</span>
              <input style={s.searchInput} placeholder="Search by title, author, ISBN..." value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button style={s.clearBtn} onClick={() => setSearch("")}>✕</button>}
            </div>
            <select style={s.filter} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
              <option value="">All Categories</option>
              {["SCIENCE","MATH","LITERATURE","HISTORY","GEOGRAPHY","ARTS","SPORTS","TECH","MISC"].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={s.tableWrap}>
            {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
            : books.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No books found</p></div>
            : (
              <table style={s.table}>
                <thead><tr style={s.thead}>{["Code","Title","Author","Category","Available","Total","Location","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                <tbody>
                  {books.map((b, i) => (
                    <tr key={b.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                      <td style={s.td}><span style={s.idBadge}>{b.bookCode}</span></td>
                      <td style={s.td}><p style={{ color: "#e8dcc8", fontSize: 14, margin: 0 }}>{b.title}</p></td>
                      <td style={s.td}><span style={s.greyTxt}>{b.author}</span></td>
                      <td style={s.td}><span style={s.typeBadge}>{b.category}</span></td>
                      <td style={s.td}><span style={{ color: b.availableCopies > 0 ? "#34d399" : "#f87171", fontSize: 16, fontWeight: 400 }}>{b.availableCopies}</span></td>
                      <td style={s.td}><span style={s.greyTxt}>{b.totalCopies}</span></td>
                      <td style={s.td}><span style={s.greyTxt}>{b.location || "—"}</span></td>
                      <td style={s.td}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button style={s.editBtn} onClick={() => openEdit(b)}>Edit</button>
                          <button style={s.issueSmBtn} onClick={() => { setIssueForm({ ...issueForm, bookId: b.id }); setShowIssueForm(true); }}>Issue</button>
                          <button style={s.delBtn} onClick={() => setDeleteId(b.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === "issues" && (
        <>
          <div style={s.filters}>
            <select style={s.filter} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              {["ISSUED","RETURNED","OVERDUE","LOST"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={s.tableWrap}>
            {loading ? <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
            : issues.length === 0 ? <div style={s.empty}><p style={s.emptyTxt}>No issues found</p></div>
            : (
              <table style={s.table}>
                <thead><tr style={s.thead}>{["Book","Student","Issued","Due","Return","Fine","Status","Action"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                <tbody>
                  {issues.map((issue, i) => {
                    const overdue = issue.status === "ISSUED" && new Date(issue.dueDate) < new Date();
                    return (
                      <tr key={issue.id} style={{ ...s.tr, background: i % 2 === 0 ? "#0d1117" : "#0a0a0f" }}>
                        <td style={s.td}><p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{issue.bookTitle}</p><p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{issue.bookCode}</p></td>
                        <td style={s.td}><p style={{ color: "#e8dcc8", fontSize: 13, margin: 0 }}>{issue.studentName}</p><p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{issue.studentRollId}</p></td>
                        <td style={s.td}><span style={s.greyTxt}>{issue.issueDate}</span></td>
                        <td style={s.td}><span style={{ color: overdue ? "#f87171" : "#6b7fa3", fontSize: 13 }}>{issue.dueDate}</span></td>
                        <td style={s.td}><span style={s.greyTxt}>{issue.returnDate || "—"}</span></td>
                        <td style={s.td}><span style={{ color: issue.fineAmount > 0 ? "#f87171" : "#4a5568", fontSize: 13 }}>₹{issue.fineAmount || 0}</span></td>
                        <td style={s.td}>
                          <span style={{ ...s.badge, ...(issue.status === "RETURNED" ? { background: "rgba(16,185,129,0.1)", color: "#34d399", borderColor: "rgba(16,185,129,0.3)" } : overdue ? { background: "rgba(239,68,68,0.1)", color: "#f87171", borderColor: "rgba(239,68,68,0.3)" } : { background: "rgba(200,169,110,0.1)", color: "#c8a96e", borderColor: "rgba(200,169,110,0.3)" }) }}>{overdue ? "OVERDUE" : issue.status}</span>
                        </td>
                        <td style={s.td}>
                          {issue.status === "ISSUED" && <button style={s.returnBtn} onClick={() => handleReturn(issue.id)}>Return</button>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Add/Edit Book Modal */}
      {showBookForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowBookForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>{editBook ? "EDITING" : "NEW BOOK"}</p><h2 style={s.modalTitle}>{editBook ? "Update Book" : "Add Book"}</h2></div>
              <button style={s.closeBtn} onClick={() => setShowBookForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveBook} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <FI label="Title" value={bookForm.title} onChange={bf("title")} required full />
                <FI label="Author" value={bookForm.author} onChange={bf("author")} required />
                <FI label="ISBN" value={bookForm.isbn} onChange={bf("isbn")} />
                <FI label="Publisher" value={bookForm.publisher} onChange={bf("publisher")} />
                <FI label="Publish Year" type="number" value={bookForm.publishYear} onChange={bf("publishYear")} />
                <SI label="Category" value={bookForm.category} onChange={bf("category")} opts={["SCIENCE","MATH","LITERATURE","HISTORY","GEOGRAPHY","ARTS","SPORTS","TECH","MISC"]} />
                <FI label="Total Copies" type="number" value={bookForm.totalCopies} onChange={bf("totalCopies")} />
                <FI label="Location (Shelf)" value={bookForm.location} onChange={bf("location")} />
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowBookForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editBook ? "Update" : "Add Book"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      {showIssueForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowIssueForm(false)}>
          <div style={{ ...s.modal, maxWidth: 460 }}>
            <div style={s.modalHdr}>
              <div><p style={s.modalMeta}>ISSUE BOOK</p><h2 style={s.modalTitle}>Issue to Student</h2></div>
              <button style={s.closeBtn} onClick={() => setShowIssueForm(false)}>✕</button>
            </div>
            <form onSubmit={handleIssue} style={s.form}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Select Book</label>
                  <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }} value={issueForm.bookId} onChange={e => setIssueForm({ ...issueForm, bookId: e.target.value })} required>
                    <option value="">Choose book...</option>
                    {books.filter(b => b.availableCopies > 0).map(b => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} available)</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>Select Student</label>
                  <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }} value={issueForm.studentId} onChange={e => setIssueForm({ ...issueForm, studentId: e.target.value })} required>
                    <option value="">Choose student...</option>
                    {students.map(st => <option key={st.id} value={st.id}>{st.firstName} {st.lastName} ({st.studentId})</option>)}
                  </select>
                </div>
                <p style={{ color: "#4a5568", fontSize: 12, margin: 0 }}>Due date will be set to 14 days from today automatically.</p>
              </div>
              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowIssueForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Issuing..." : "Issue Book"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete Book?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px" }}>This cannot be undone.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button style={s.cancelBtn} onClick={() => setDeleteId(null)}>Cancel</button>
              <button style={s.confirmDel} onClick={handleDeleteBook}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const FI = ({ label, value, onChange, type = "text", required, full }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, ...(full ? { gridColumn: "1 / -1" } : {}) }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none", width: "100%", boxSizing: "border-box" }} type={type} value={value} onChange={onChange} required={required} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia', serif", outline: "none" }} value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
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
  statLbl: { fontSize: 10, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  tabs: { display: "flex", borderBottom: "1px solid #1a2540", marginBottom: 0 },
  tabBtn: { background: "transparent", border: "none", borderBottom: "2px solid transparent", color: "#4a5568", padding: "12px 24px", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", marginBottom: -1 },
  tabActive: { color: "#c8a96e", borderBottomColor: "#c8a96e" },
  filters: { display: "flex", gap: 12, margin: "20px 0", alignItems: "center" },
  searchWrap: { flex: 1, display: "flex", alignItems: "center", background: "#0d1117", border: "1px solid #1a2540" },
  searchIcon: { padding: "0 14px", color: "#c8a96e", fontSize: 20 },
  searchInput: { flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8dcc8", fontSize: 13, padding: "12px 0", fontFamily: "'Georgia', serif" },
  clearBtn: { background: "none", border: "none", color: "#4a5568", cursor: "pointer", padding: "0 14px", fontSize: 14 },
  filter: { background: "#0d1117", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 16px", fontSize: 12, fontFamily: "'Georgia', serif", cursor: "pointer", outline: "none" },
  tableWrap: { border: "1px solid #1a2540", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  thead: { borderBottom: "2px solid #1a2540", background: "#080c14" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" },
  tr: { borderBottom: "1px solid #111827" },
  td: { padding: "12px 16px", verticalAlign: "middle" },
  idBadge: { fontSize: 11, color: "#c8a96e", letterSpacing: 1, fontFamily: "monospace" },
  greyTxt: { color: "#6b7fa3", fontSize: 13 },
  typeBadge: { fontSize: 10, color: "#6b7fa3", letterSpacing: 1, textTransform: "uppercase" },
  badge: { display: "inline-block", padding: "3px 10px", fontSize: 10, letterSpacing: 1, textTransform: "uppercase", border: "1px solid" },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "5px 10px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  issueSmBtn: { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "5px 10px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  returnBtn: { background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.3)", color: "#c8a96e", padding: "6px 14px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "5px 10px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia', serif" },
  empty: { padding: "60px 20px", textAlign: "center" },
  emptyTxt: { color: "#4a5568", fontSize: 16 },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  form: { padding: "24px 32px 32px" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  saveBtn: { background: "linear-gradient(135deg, #c8a96e, #a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif" },
};