import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { StatsState } from "@/store/stats.slice";

// Notification handler — menentukan bagaimana notifikasi ditampilkan
// ketika aplikasi sedang aktif (foreground).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function handleRegistrationError(errorMessage: string): void {
  console.warn(`[Notifications] ${errorMessage}`);
}

/**
 * Meminta izin notifikasi, menyiapkan Android channel, lalu mengambil
 * Expo Push Token yang terhubung dengan Firebase Cloud Messaging (FCM).
 *
 * @returns Expo Push Token (string) atau undefined bila gagal/izin ditolak.
 */
export async function registerForPushNotificationsAsync(): Promise<
  string | undefined
> {
  // Android wajib memiliki notification channel.
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  // Periksa & minta izin notifikasi kepada pengguna.
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    handleRegistrationError("Izin notifikasi tidak diberikan oleh pengguna.");
    return;
  }

  // projectId diperlukan untuk menghubungkan token ke akun Expo (EAS).
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    handleRegistrationError("Project ID (EAS) tidak ditemukan.");
    return;
  }

  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;
    console.log("[Notifications] Expo Push Token:", pushTokenString);
    return pushTokenString;
  } catch (e: unknown) {
    handleRegistrationError(`Gagal mengambil Expo Push Token: ${e}`);
  }
}

/**
 * Mengirim notifikasi LOKAL hasil penyimpanan data ke Supabase.
 * Notifikasi tampil seketika di perangkat, lengkap dengan longitude & latitude.
 *
 * TUGAS Week 13: notifikasi juga menampilkan jumlah success/failed tiap
 * fungsi firebase (database & FCM) — mirip notifikasi "Bluetooth share".
 *
 * @returns true bila notifikasi berhasil dijadwalkan, false bila gagal.
 */
export async function notifyDatabaseInsert(params: {
  success: boolean;
  latitude: number;
  longitude: number;
  errorMessage?: string;
  stats: StatsState;
}): Promise<boolean> {
  const { success, latitude, longitude, errorMessage, stats } = params;

  const coords = `Lat: ${latitude.toFixed(6)}, Lon: ${longitude.toFixed(6)}`;

  const title = success
    ? "✅ Data berhasil masuk ke database"
    : "❌ Data gagal masuk ke database";

  // Ringkasan jumlah success/failed tiap fungsi firebase yang dipanggil,
  // ditampilkan seperti notifikasi "Bluetooth share: X successful, Y unsuccessful".
  const dbLine = `Database: ${stats.database.success} successful, ${stats.database.failed} unsuccessful`;
  const fcmLine = `FCM: ${stats.fcm.success} successful, ${stats.fcm.failed} unsuccessful`;

  const detail = success
    ? "Foto & lokasi tersimpan di Supabase."
    : `Penyebab: ${errorMessage ?? "Tidak diketahui"}`;

  const body = `${detail}\n${dbLine}\n${fcmLine}\n${coords}`;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: "default",
        data: { success, latitude, longitude, stats },
      },
      trigger: null, // null = tampilkan notifikasi segera.
    });
    return true;
  } catch (e: unknown) {
    console.warn("[Notifications] Gagal menjadwalkan notifikasi:", e);
    return false;
  }
}

/**
 * (Opsional) Mengirim PUSH notification melalui Expo Push Service —
 * persis pipeline yang diajarkan pada modul (server -> Expo -> FCM -> device).
 * Memerlukan Expo Push Token milik perangkat target.
 */
export async function sendPushNotification(
  expoPushToken: string,
  latitude: number,
  longitude: number,
): Promise<void> {
  const message = {
    to: expoPushToken,
    sound: "default",
    title: "Data masuk ke Supabase",
    body: `Lokasi - Latitude: ${latitude.toFixed(6)}, Longitude: ${longitude.toFixed(6)}`,
    data: { latitude, longitude },
  };

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Accept-encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
}
