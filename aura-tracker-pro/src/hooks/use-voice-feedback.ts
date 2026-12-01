import { useCallback } from "react";
import { speak } from "@/lib/voiceUtils";
import {
  getSoundEnabled,
  playNotificationTwoTone,
  playNotificationBeep,
  playNotification,
  playSuccessChime,
  playUpgradeChime,
  playErrorTone,
} from "@/lib/notificationSound";

// Voice announcements are opt-in (default OFF) to avoid unsolicited TTS on general UI actions
export const getVoiceEnabled = (): boolean => {
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem("voiceEnabled");
  if (saved === null) return false;
  try {
    return JSON.parse(saved) === true;
  } catch {
    return false;
  }
};

export const setVoiceEnabled = (enabled: boolean): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("voiceEnabled", JSON.stringify(enabled));
};

export const useVoiceFeedback = () => {
  const soundEnabled = getSoundEnabled();
  const voiceEnabled = getVoiceEnabled();

  const announce = useCallback((message: string, force = false) => {
    if (!force && !getVoiceEnabled()) return;
    speak(message);
  }, []);

  const playSound = useCallback((useCustomSound = true) => {
    if (!getSoundEnabled()) return;
    playNotification(useCustomSound);
  }, []);

  const playBeep = useCallback(() => {
    if (!getSoundEnabled()) return;
    playNotificationBeep();
  }, []);

  const playTwoTone = useCallback(() => {
    if (!getSoundEnabled()) return;
    playNotificationTwoTone();
  }, []);

  const playSuccess = useCallback(() => {
    if (!getSoundEnabled()) return;
    playSuccessChime();
  }, []);

  const playUpgrade = useCallback(() => {
    if (!getSoundEnabled()) return;
    playUpgradeChime();
  }, []);

  const playError = useCallback(() => {
    if (!getSoundEnabled()) return;
    playErrorTone();
  }, []);

  const notify = useCallback(
    (message: string, withSound = false, useCustomSound = true) => {
      if (getVoiceEnabled()) {
        speak(message);
      }

      if (withSound && getSoundEnabled()) {
        playNotification(useCustomSound);
      }
    },
    []
  );

  return {
    announce,
    playSound,
    playBeep,
    playTwoTone,
    playSuccess,
    playUpgrade,
    playError,
    notify,
    voiceEnabled,
    soundEnabled,
  };
};
