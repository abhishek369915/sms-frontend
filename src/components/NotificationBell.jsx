import { useState } from "react";
import { useWebSocket } from "../hooks/useWebSocket";

export default function NotificationBell() {
  const { notifications, connected, clearNotification, clearAll } = useWebSocket();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  const PRIORITY_COLORS = {
    HIGH:   "#f87171",
    MEDIUM: "#fbbf24",
    LOW:    "#34d399",
  };

  const TYPE_ICONS = {
    HOMEWORK:     "◧",
    ANNOUNCEMENT: "◬",
    FEE:          "₹",
    EXAM:         "✦",
    ALERT:        "⚠",
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Bell Button */}
      <button style={s.bell} onClick={() => setOpen(!open)}>
        <span style={{ fontSize: 16 }}>🔔</span>
        {unread > 0 && (
          <span style={s.badge}>{unread > 9 ? "9+" : unread}</span>
        )}
        <span style={{ ...s.dot, background: connected ? "#34d399" : "#f87171" }} title={connected ? "Live" : "Offline"} />
      </button>

      {/* Dropdown */}
      {open && (
        <>
          <div style={s.backdrop} onClick={() => setOpen(false)} />
          <div style={s.dropdown}>
            <div style={s.dropHeader}>
              <span style={s.dropTitle}>Notifications</span>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ ...s.connStatus, color: connected ? "#34d399" : "#f87171" }}>
                  {connected ? "● Live" : "○ Offline"}
                </span>
                {notifications.length > 0 && (
                  <button style={s.clearBtn} onClick={clearAll}>Clear all</button>
                )}
              </div>
            </div>
            <div style={s.notifList}>
              {notifications.length === 0 ? (
                <div style={s.empty}>
                  <p style={{ color: "#2a3a5a", fontSize: 12, margin: 0 }}>No notifications yet</p>
                  <p style={{ color: "#1a2540", fontSize: 11, margin: "4px 0 0" }}>Real-time alerts will appear here</p>
                </div>
              ) : (
                notifications.map(n => (
                  <div key={n.id} style={s.notifItem}>
                    <div style={s.notifLeft}>
                      <span style={{ ...s.typeIcon, color: PRIORITY_COLORS[n.priority] || "#c8a96e" }}>
                        {TYPE_ICONS[n.type] || "◬"}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={s.notifTitle}>{n.title}</p>
                        <p style={s.notifMsg}>{n.message}</p>
                        <p style={s.notifTime}>{new Date(n.timestamp).toLocaleTimeString()}</p>
                      </div>
                    </div>
                    <button style={s.dismissBtn} onClick={() => clearNotification(n.id)}>✕</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const s = {
  bell: { position: "relative", background: "transparent", border: "1px solid #1a2540", color: "#6b7fa3", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  badge: { position: "absolute", top: -6, right: -6, background: "#f87171", color: "#fff", fontSize: 9, width: 16, height: 16, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace" },
  dot: { position: "absolute", bottom: 4, right: 4, width: 6, height: 6, borderRadius: "50%" },
  backdrop: { position: "fixed", inset: 0, zIndex: 99 },
  dropdown: { position: "absolute", right: 0, top: "calc(100% + 8px)", width: 360, background: "#0d1117", border: "1px solid #1a2540", zIndex: 100, boxShadow: "0 8px 32px rgba(0,0,0,0.4)", fontFamily: "'Georgia',serif" },
  dropHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "1px solid #1a2540" },
  dropTitle: { color: "#e8dcc8", fontSize: 13, letterSpacing: 1 },
  connStatus: { fontSize: 10, letterSpacing: 1 },
  clearBtn: { background: "none", border: "none", color: "#4a5568", fontSize: 10, cursor: "pointer", letterSpacing: 1, fontFamily: "'Georgia',serif" },
  notifList: { maxHeight: 380, overflowY: "auto" },
  empty: { padding: "32px 16px", textAlign: "center" },
  notifItem: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "12px 16px", borderBottom: "1px solid #0a0a0f", gap: 8 },
  notifLeft: { display: "flex", gap: 10, flex: 1, minWidth: 0 },
  typeIcon: { fontSize: 16, flexShrink: 0, marginTop: 2 },
  notifTitle: { color: "#e8dcc8", fontSize: 12, margin: "0 0 3px", fontWeight: "bold" },
  notifMsg: { color: "#6b7fa3", fontSize: 11, margin: "0 0 3px", lineHeight: 1.4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  notifTime: { color: "#2a3a5a", fontSize: 10, margin: 0, letterSpacing: 1 },
  dismissBtn: { background: "none", border: "none", color: "#2a3a5a", cursor: "pointer", fontSize: 11, padding: "2px 4px", flexShrink: 0 },
};