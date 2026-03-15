import { useEffect, useRef, useState, useCallback } from "react";

// Uses native WebSocket (SockJS fallback handled via URL)
export function useWebSocket() {
  const [notifications, setNotifications] = useState([]);
  const [connected,     setConnected]     = useState(false);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    try {
      // Try native WS first; SockJS endpoint on backend
      const ws = new WebSocket("ws://localhost:8090/ws/websocket");
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        // Subscribe to /topic/notifications via STOMP frame
        ws.send("CONNECT\naccept-version:1.2\nheart-beat:0,0\n\n\0");
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.title) {
            const notif = { ...data, id: Date.now() };
            setNotifications(prev => [notif, ...prev].slice(0, 20));
            // Browser push notification
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification(`📢 ${data.title}`, {
                body:    data.message,
                icon:    "/favicon.ico",
                badge:   "/favicon.ico",
                tag:     `sms-notif-${Date.now()}`,
              });
            }
          }
        } catch {}
      };

      ws.onclose = () => {
        setConnected(false);
        // Auto-reconnect after 5 seconds
        setTimeout(connect, 5000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (err) {
      console.warn("WebSocket connection failed:", err);
    }
  }, []);

  useEffect(() => {
    // Request browser notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    connect();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  const clearNotification = (id) => setNotifications(prev => prev.filter(n => n.id !== id));
  const clearAll = () => setNotifications([]);

  return { notifications, connected, clearNotification, clearAll };
}