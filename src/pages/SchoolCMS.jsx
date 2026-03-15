import { useState, useEffect, useCallback } from "react";
import { schoolContentService } from "../services/landingService";

const SECTIONS = [
  { key: "hero",         label: "Hero",          icon: "⬡" },
  { key: "about",        label: "About",         icon: "◎" },
  { key: "event",        label: "Events",        icon: "✦" },
  { key: "announcement", label: "Announcements", icon: "◬" },
  { key: "gallery_item", label: "Gallery",       icon: "⊞" },
  { key: "admissions",   label: "Admissions",    icon: "◈" },
  { key: "contact",      label: "Contact",       icon: "☎" },
];

export default function SchoolCMS() {
  const [activeSection, setActiveSection] = useState("hero");
  const [items,   setItems]   = useState([]);
  const [stats,   setStats]   = useState({});
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form,    setForm]    = useState({});
  const [saving,  setSaving]  = useState(false);
  const [toast,   setToast]   = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [data, st] = await Promise.all([
        schoolContentService.getAll(activeSection),
        schoolContentService.getStats(),
      ]);
      setItems(Array.isArray(data) ? data : [data].filter(Boolean));
      setStats(st);
    } catch (err) { showToast(err.message, "error"); }
    finally { setLoading(false); }
  }, [activeSection]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm({ section: activeSection, isActive: true, sortOrder: 0 }); setEditItem(null); setShowForm(true); };
  const openEdit = (item) => { setForm({ ...item }); setEditItem(item); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editItem) await schoolContentService.update(editItem.id, form);
      else await schoolContentService.create(form);
      showToast(editItem ? "Updated!" : "Created!");
      setShowForm(false); load();
    } catch (err) { showToast(err.message, "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await schoolContentService.delete(deleteId); showToast("Deleted"); setDeleteId(null); load(); }
    catch (err) { showToast(err.message, "error"); }
  };

  const fc = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <div style={s.page}>
      {toast && <div style={{ ...s.toast, background: toast.type === "error" ? "rgba(239,68,68,0.95)" : "rgba(16,185,129,0.95)" }}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.msg}</div>}

      <div style={s.header}>
        <div>
          <p style={s.meta}>SCHOOL WEBSITE</p>
          <h1 style={s.title}>Content Management</h1>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <a href="http://localhost:5173" target="_blank" rel="noreferrer" style={{ ...s.previewBtn }}>Preview Website ↗</a>
          <button style={s.addBtn} onClick={openAdd}>+ Add Content</button>
        </div>
      </div>

      {/* Stats */}
      <div style={s.statsRow}>
        {[
          { label: "Total Items",    value: stats.total         ?? "—" },
          { label: "Events",         value: stats.events        ?? "—" },
          { label: "Announcements",  value: stats.announcements ?? "—" },
          { label: "Gallery Items",  value: stats.galleryItems  ?? "—" },
          { label: "Active",         value: stats.activeItems   ?? "—" },
        ].map(st => (
          <div key={st.label} style={s.statCard}>
            <span style={s.statVal}>{st.value}</span>
            <span style={s.statLbl}>{st.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 24 }}>
        {/* Section Tabs */}
        <div style={s.sectionNav}>
          {SECTIONS.map(sec => (
            <button key={sec.key}
              style={{ ...s.secBtn, ...(activeSection === sec.key ? s.secBtnActive : {}) }}
              onClick={() => setActiveSection(sec.key)}>
              <span>{sec.icon}</span>
              <span>{sec.label}</span>
              {activeSection === sec.key && <span style={s.secIndicator} />}
            </button>
          ))}
        </div>

        {/* Content List */}
        <div style={{ flex: 1 }}>
          {loading ? (
            <div style={s.empty}><p style={s.emptyTxt}>◌ Loading...</p></div>
          ) : items.length === 0 ? (
            <div style={s.empty}>
              <p style={s.emptyTxt}>No content yet for this section</p>
              <button style={s.addBtn} onClick={openAdd}>+ Add First Item</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {items.map(item => (
                <div key={item.id} style={s.itemCard}>
                  <div style={s.itemLeft}>
                    <span style={{ ...s.activeBadge, background: item.isActive ? "rgba(16,185,129,0.1)" : "rgba(107,127,163,0.1)", color: item.isActive ? "#34d399" : "#6b7fa3", borderColor: item.isActive ? "rgba(16,185,129,0.3)" : "rgba(107,127,163,0.3)" }}>
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                    <div>
                      <p style={s.itemTitle}>{item.title || item.heroTagline || item.aboutTitle || item.admissionsTitle || item.imageCaption || `${activeSection} content`}</p>
                      <p style={s.itemSub}>{item.description || item.heroSubtitle || item.aboutBody || item.admissionsBody || item.contactAddress || ""}</p>
                    </div>
                  </div>
                  <div style={s.itemActions}>
                    <button style={s.editBtn} onClick={() => openEdit(item)}>Edit</button>
                    <button style={s.delBtn}  onClick={() => setDeleteId(item.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={s.modal}>
            <div style={s.modalHdr}>
              <div>
                <p style={s.modalMeta}>{activeSection.toUpperCase()}</p>
                <h2 style={s.modalTitle}>{editItem ? "Edit Content" : "Add Content"}</h2>
              </div>
              <button style={s.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} style={s.form}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

                {/* HERO fields */}
                {activeSection === "hero" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Tagline (School Name)" value={form.heroTagline || ""} onChange={fc("heroTagline")} /></div>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Subtitle" value={form.heroSubtitle || ""} onChange={fc("heroSubtitle")} /></div>
                  <FI label="CTA Button Text" value={form.heroCta || ""} onChange={fc("heroCta")} />
                  <FI label="Hero Image URL" value={form.heroImageUrl || ""} onChange={fc("heroImageUrl")} />
                </>}

                {/* ABOUT fields */}
                {activeSection === "about" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Title" value={form.aboutTitle || ""} onChange={fc("aboutTitle")} /></div>
                  <div style={{ gridColumn: "1/-1" }}><TA label="Body Text" value={form.aboutBody || ""} onChange={fc("aboutBody")} /></div>
                  <FI label="Image URL" value={form.aboutImageUrl || ""} onChange={fc("aboutImageUrl")} />
                  <FI label="Highlights (comma separated)" value={(form.aboutHighlights || []).join(",")} onChange={e => setForm(p => ({ ...p, aboutHighlights: e.target.value.split(",").map(s => s.trim()) }))} />
                </>}

                {/* EVENT fields */}
                {activeSection === "event" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Event Title" value={form.title || ""} onChange={fc("title")} required /></div>
                  <div style={{ gridColumn: "1/-1" }}><TA label="Description" value={form.description || ""} onChange={fc("description")} /></div>
                  <FI label="Date" value={form.date || ""} onChange={fc("date")} placeholder="e.g. Jan 26, 2026" />
                  <SI label="Event Type" value={form.eventType || "ACADEMIC"} onChange={fc("eventType")} opts={["SPORTS","CULTURAL","ACADEMIC","EXAM","HOLIDAY"]} />
                  <SI label="Priority" value={form.priority || "MEDIUM"} onChange={fc("priority")} opts={["HIGH","MEDIUM","LOW"]} />
                  <FI label="Sort Order" type="number" value={form.sortOrder || 0} onChange={fc("sortOrder")} />
                </>}

                {/* ANNOUNCEMENT fields */}
                {activeSection === "announcement" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Title" value={form.title || ""} onChange={fc("title")} required /></div>
                  <div style={{ gridColumn: "1/-1" }}><TA label="Message" value={form.description || ""} onChange={fc("description")} /></div>
                  <FI label="Date" value={form.date || ""} onChange={fc("date")} />
                  <SI label="Priority" value={form.priority || "MEDIUM"} onChange={fc("priority")} opts={["HIGH","MEDIUM","LOW"]} />
                </>}

                {/* GALLERY fields */}
                {activeSection === "gallery_item" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Image URL" value={form.imageUrl || ""} onChange={fc("imageUrl")} required /></div>
                  <FI label="Caption" value={form.imageCaption || ""} onChange={fc("imageCaption")} />
                  <FI label="Category" value={form.imageCategory || ""} onChange={fc("imageCategory")} placeholder="e.g. Sports, Events" />
                  <FI label="Sort Order" type="number" value={form.sortOrder || 0} onChange={fc("sortOrder")} />
                </>}

                {/* ADMISSIONS fields */}
                {activeSection === "admissions" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Title" value={form.admissionsTitle || ""} onChange={fc("admissionsTitle")} /></div>
                  <div style={{ gridColumn: "1/-1" }}><TA label="Body Text" value={form.admissionsBody || ""} onChange={fc("admissionsBody")} /></div>
                  <FI label="Steps (comma separated)" value={(form.admissionsSteps || []).join(",")} onChange={e => setForm(p => ({ ...p, admissionsSteps: e.target.value.split(",").map(s => s.trim()) }))} />
                  <FI label="Deadline" value={form.admissionsDeadline || ""} onChange={fc("admissionsDeadline")} placeholder="e.g. March 31, 2026" />
                  <FI label="Contact Email" value={form.admissionsContactEmail || ""} onChange={fc("admissionsContactEmail")} />
                  <FI label="Contact Phone" value={form.admissionsContactPhone || ""} onChange={fc("admissionsContactPhone")} />
                </>}

                {/* CONTACT fields */}
                {activeSection === "contact" && <>
                  <div style={{ gridColumn: "1/-1" }}><FI label="Address" value={form.contactAddress || ""} onChange={fc("contactAddress")} /></div>
                  <FI label="Phone" value={form.contactPhone || ""} onChange={fc("contactPhone")} />
                  <FI label="Email" value={form.contactEmail || ""} onChange={fc("contactEmail")} />
                  <FI label="Website" value={form.contactWebsite || ""} onChange={fc("contactWebsite")} />
                  <div style={{ gridColumn: "1/-1" }}><FI label="Google Maps Embed URL" value={form.contactMapEmbedUrl || ""} onChange={fc("contactMapEmbedUrl")} /></div>
                </>}

                {/* Common */}
                <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                  <input type="checkbox" id="isActive" checked={form.isActive ?? true} onChange={fc("isActive")} style={{ width: 16, height: 16 }} />
                  <label htmlFor="isActive" style={{ color: "#6b7fa3", fontSize: 12, cursor: "pointer" }}>Active (visible on website)</label>
                </div>
              </div>

              <div style={s.modalFooter}>
                <button type="button" style={s.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" style={s.saveBtn} disabled={saving}>{saving ? "Saving..." : editItem ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={s.overlay}>
          <div style={s.confirm}>
            <p style={{ fontSize: 32, color: "#f87171", margin: "0 0 16px" }}>⚠</p>
            <h3 style={{ color: "#e8dcc8", fontSize: 20, fontWeight: 400, margin: "0 0 8px" }}>Delete this item?</h3>
            <p style={{ color: "#4a5568", fontSize: 13, margin: "0 0 28px" }}>This will remove it from the public website.</p>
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

const FI = ({ label, value, onChange, type = "text", placeholder, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <input style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", width: "100%", boxSizing: "border-box" }}
      type={type} value={value} onChange={onChange} placeholder={placeholder} required={required} />
  </div>
);
const TA = ({ label, value, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <textarea style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none", minHeight: 80, resize: "vertical", width: "100%", boxSizing: "border-box" }}
      value={value} onChange={onChange} />
  </div>
);
const SI = ({ label, value, onChange, opts }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 10, color: "#6b7fa3", letterSpacing: 2, textTransform: "uppercase" }}>{label}</label>
    <select style={{ background: "#0a0a0f", border: "1px solid #1a2540", color: "#e8dcc8", padding: "10px 12px", fontSize: 13, fontFamily: "'Georgia',serif", outline: "none" }}
      value={value} onChange={onChange}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const s = {
  page: { fontFamily: "'Georgia',serif", color: "#e8dcc8" },
  toast: { position: "fixed", top: 20, right: 20, zIndex: 2000, padding: "14px 20px", color: "#fff", fontSize: 13 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 },
  meta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  title: { fontSize: 32, fontWeight: 400, color: "#e8dcc8", margin: 0 },
  addBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 24px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  previewBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif", textDecoration: "none", display: "inline-flex", alignItems: "center" },
  statsRow: { display: "flex", gap: 16, marginBottom: 28 },
  statCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 4, flex: 1 },
  statVal: { fontSize: 24, color: "#c8a96e" },
  statLbl: { fontSize: 9, color: "#4a5568", letterSpacing: 2, textTransform: "uppercase" },
  sectionNav: { display: "flex", flexDirection: "column", gap: 4, width: 180, flexShrink: 0 },
  secBtn: { display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "transparent", border: "none", color: "#4a5568", cursor: "pointer", fontFamily: "'Georgia',serif", fontSize: 13, textAlign: "left", width: "100%", position: "relative" },
  secBtnActive: { color: "#e8dcc8", background: "rgba(200,169,110,0.06)" },
  secIndicator: { position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", width: 3, height: 16, background: "#c8a96e" },
  empty: { padding: "60px 20px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 },
  emptyTxt: { color: "#4a5568", fontSize: 14 },
  itemCard: { background: "#0d1117", border: "1px solid #1a2540", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 },
  itemLeft: { display: "flex", alignItems: "center", gap: 16, flex: 1, minWidth: 0 },
  activeBadge: { display: "inline-block", padding: "3px 10px", fontSize: 9, letterSpacing: 1, textTransform: "uppercase", border: "1px solid", flexShrink: 0 },
  itemTitle: { color: "#e8dcc8", fontSize: 14, margin: "0 0 4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  itemSub: { color: "#4a5568", fontSize: 12, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 400 },
  itemActions: { display: "flex", gap: 8, flexShrink: 0 },
  editBtn: { background: "transparent", border: "1px solid #1a2540", color: "#c8a96e", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  delBtn: { background: "transparent", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "6px 16px", fontSize: 11, cursor: "pointer", fontFamily: "'Georgia',serif" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 },
  modal: { background: "#0d1117", border: "1px solid #1a2540", width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto" },
  modalHdr: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "28px 32px 20px", borderBottom: "1px solid #1a2540" },
  modalMeta: { color: "#c8a96e", fontSize: 10, letterSpacing: 3, textTransform: "uppercase", margin: "0 0 6px 0" },
  modalTitle: { color: "#e8dcc8", fontSize: 22, fontWeight: 400, margin: 0 },
  closeBtn: { background: "none", border: "1px solid #1a2540", color: "#6b7fa3", width: 32, height: 32, cursor: "pointer", fontSize: 14 },
  form: { padding: "24px 32px 32px" },
  modalFooter: { display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 28, paddingTop: 20, borderTop: "1px solid #1a2540" },
  cancelBtn: { background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", padding: "12px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  saveBtn: { background: "linear-gradient(135deg,#c8a96e,#a07840)", border: "none", color: "#0a0a0f", padding: "12px 28px", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
  confirm: { background: "#0d1117", border: "1px solid #1a2540", padding: "40px", textAlign: "center", maxWidth: 360, width: "100%" },
  confirmDel: { background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", color: "#f87171", padding: "10px 24px", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia',serif" },
};