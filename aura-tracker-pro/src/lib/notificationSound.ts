type AudioContextConstructor = typeof AudioContext;

interface WindowWithWebkit extends Window {
  webkitAudioContext?: AudioContextConstructor;
}

// Reuse a single AudioContext to prevent hitting browser limits (~6 contexts)
let sharedAudioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    const SelectedContext =
      window.AudioContext || (window as WindowWithWebkit).webkitAudioContext;
    if (!SelectedContext) return null;
    sharedAudioContext = new SelectedContext();
  }

  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume().catch(() => {
      // Autoplay policy may block until user interaction
    });
  }

  return sharedAudioContext;
};

const createTone = (
  context: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain = 0.14,
  type: OscillatorType = "sine"
): void => {
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);

  oscillator.frequency.value = freq;
  oscillator.type = type;

  const startTime = context.currentTime + startOffset;

  gainNode.gain.setValueAtTime(0.0001, startTime);
  gainNode.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
};

export const playNotificationBeep = (): boolean => {
  try {
    const context = getAudioContext();
    if (!context) return false;
    createTone(context, 660, 0, 0.14, 0.12);
    return true;
  } catch {
    return false;
  }
};

export const playNotificationTwoTone = (): boolean => {
  try {
    const context = getAudioContext();
    if (!context) return false;
    createTone(context, 587.33, 0, 0.14, 0.12); // D5
    createTone(context, 880, 0.09, 0.18, 0.12); // A5
    return true;
  } catch {
    return false;
  }
};

/** Soft ascending chime for OCR receipt scan success / confirmations */
export const playSuccessChime = (): boolean => {
  try {
    const context = getAudioContext();
    if (!context) return false;
    createTone(context, 523.25, 0, 0.14, 0.12); // C5
    createTone(context, 659.25, 0.08, 0.22, 0.14); // E5
    return true;
  } catch {
    return false;
  }
};

/** Warm 3-note triad for Pro upgrade / payment confirmation */
export const playUpgradeChime = (): boolean => {
  try {
    const context = getAudioContext();
    if (!context) return false;
    createTone(context, 523.25, 0, 0.18, 0.12); // C5
    createTone(context, 659.25, 0.09, 0.2, 0.13); // E5
    createTone(context, 783.99, 0.18, 0.32, 0.14); // G5
    return true;
  } catch {
    return false;
  }
};

/** Subtle low tone for scan / action failure */
export const playErrorTone = (): boolean => {
  try {
    const context = getAudioContext();
    if (!context) return false;
    createTone(context, 240, 0, 0.14, 0.12, "triangle");
    createTone(context, 196, 0.1, 0.18, 0.1, "triangle");
    return true;
  } catch {
    return false;
  }
};

export const playNotificationSound = (): boolean => {
  try {
    const audio = new Audio("/sounds/notification.mp3");
    audio.volume = 0.4;
    audio.play().catch(() => {
      playNotificationTwoTone();
    });
    return true;
  } catch {
    return playNotificationTwoTone();
  }
};

export const playNotification = (useCustomSound = false): void => {
  if (useCustomSound) {
    playNotificationSound();
  } else {
    playNotificationTwoTone();
  }
};

export const getSoundEnabled = (): boolean => {
  if (typeof window === "undefined") return false;
  const stored = localStorage.getItem("notificationSoundEnabled");
  return stored !== "false";
};

export const setSoundEnabled = (enabled: boolean): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem("notificationSoundEnabled", enabled.toString());
};
