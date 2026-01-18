import { useEffect, useRef } from "react";
import {
  startTimeTracking,
  stopTimeTracking,
} from "@/services/timeTracking.service";

export function useTimeTracking(userId: string | null | undefined) {
  const isActiveRef = useRef(false);

  useEffect(() => {
    if (!userId) return;

    // Start tracking when user becomes active
    if (!isActiveRef.current) {
      startTimeTracking(userId);
      isActiveRef.current = true;
    }

    // Handle page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, pause tracking
        stopTimeTracking();
        isActiveRef.current = false;
      } else {
        // Page is visible, resume tracking
        startTimeTracking(userId);
        isActiveRef.current = true;
      }
    };

    // Handle window focus/blur
    const handleFocus = () => {
      if (!isActiveRef.current) {
        startTimeTracking(userId);
        isActiveRef.current = true;
      }
    };

    const handleBlur = () => {
      stopTimeTracking();
      isActiveRef.current = false;
    };

    // Add event listeners
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    // Cleanup
    return () => {
      stopTimeTracking();
      isActiveRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, [userId]);

  return null;
}
