"use client";

import { useEffect, useRef } from "react";

export default function VisitorTracker() {
  const sessionStartTime = useRef<number>(0);
  const dataSent = useRef<boolean>(false);

  useEffect(() => {
    sessionStartTime.current = Date.now();
    let visitorId = localStorage.getItem("dev_t_visitor_id");
    let isNewSession = false;

    // Check if they already have an active tab session open
    const activeSession = sessionStorage.getItem("dev_t_active_session");
    if (!activeSession) {
      isNewSession = true;
      sessionStorage.setItem("dev_t_active_session", "true");
    }

    // Assign ID if they are completely new
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("dev_t_visitor_id", visitorId);
    }

    // Function to send data on tab close or navigation
    const sendTrackingData = () => {
      if (dataSent.current) return;

      const timeSpentMs = Date.now() - sessionStartTime.current;
      const timeSpentSeconds = Math.round(timeSpentMs / 1000);

      // Using fetch with keepalive ensures the request finishes even if the tab closes
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          timeSpentSeconds,
          userAgent: navigator.userAgent,
          isNewSession
        }),
        keepalive: true
      }).catch(console.error);

      dataSent.current = true;
    };

    // Modern browsers prefer visibilitychange for handling page exits
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        sendTrackingData();
      }
    };

    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", sendTrackingData);

    return () => {
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", sendTrackingData);
    };
  }, []);

  return null; // This component is invisible
}