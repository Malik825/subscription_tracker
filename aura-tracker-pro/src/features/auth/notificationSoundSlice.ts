import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  getSoundEnabled,
  playNotificationSound,
  setSoundEnabled as persistSoundEnabled,
} from "@/lib/notificationSound";

interface NotificationSoundState {
  soundEnabled: boolean;
  lastUnreadCount: number;
}

const initialState: NotificationSoundState = {
  soundEnabled: getSoundEnabled(),
  lastUnreadCount: 0,
};

const notificationSoundSlice = createSlice({
  name: "notificationSound",
  initialState,
  reducers: {
    toggleSound: (state) => {
      state.soundEnabled = !state.soundEnabled;
      persistSoundEnabled(state.soundEnabled);
    },
    setSoundEnabled: (state, action: PayloadAction<boolean>) => {
      state.soundEnabled = action.payload;
      persistSoundEnabled(action.payload);
    },
    playSound: (state) => {
      if (state.soundEnabled) {
        playNotificationSound();
      }
    },
    updateUnreadCount: (state, action: PayloadAction<number>) => {
      const newCount = action.payload;

      // Play sound only when new notifications arrive after initial load
      if (
        state.soundEnabled &&
        newCount > state.lastUnreadCount &&
        state.lastUnreadCount > 0
      ) {
        playNotificationSound();
      }

      state.lastUnreadCount = newCount;
    },
  },
});

export const { toggleSound, setSoundEnabled, playSound, updateUnreadCount } =
  notificationSoundSlice.actions;
export default notificationSoundSlice.reducer;
