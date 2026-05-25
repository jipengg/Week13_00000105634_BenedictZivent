import { createSlice } from "@reduxjs/toolkit";

// Statistik untuk satu "fungsi firebase" yang dipanggil.
export interface FunctionStats {
  success: number;
  failed: number;
}

// State global: jumlah success & failed untuk tiap fungsi firebase.
// - database : penyimpanan data ke database (Supabase / Firestore)
// - fcm      : pengiriman push notification (Firebase Cloud Messaging)
export interface StatsState {
  database: FunctionStats;
  fcm: FunctionStats;
}

const initialState: StatsState = {
  database: { success: 0, failed: 0 },
  fcm: { success: 0, failed: 0 },
};

// statsSlice menyimpan logic state & action untuk hitungan success/failed.
const statsSlice = createSlice({
  name: "stats",
  initialState,
  reducers: {
    // Fungsi database (Firestore) berhasil dipanggil.
    databaseSucceeded(state) {
      state.database.success += 1;
    },
    // Fungsi database (Firestore) gagal dipanggil.
    databaseFailed(state) {
      state.database.failed += 1;
    },
    // Fungsi FCM (notifikasi) berhasil dipanggil.
    fcmSucceeded(state) {
      state.fcm.success += 1;
    },
    // Fungsi FCM (notifikasi) gagal dipanggil.
    fcmFailed(state) {
      state.fcm.failed += 1;
    },
    // Reset semua hitungan kembali ke nol.
    resetStats() {
      return initialState;
    },
  },
});

export const {
  databaseSucceeded,
  databaseFailed,
  fcmSucceeded,
  fcmFailed,
  resetStats,
} = statsSlice.actions;

export default statsSlice.reducer;
