import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

import { clearLocalChats } from "@/src/features/coach/local-chats";
import { clearLocalSelfies } from "@/src/features/media/selfieStore";
import { storage } from "@/src/utils/storage";

export async function clearLocalAccountData(userId: string) {
  if (!userId || userId === "local") throw new Error("A signed-in account is required.");
  // Keep media indexes until their files are removed, so failed cleanup can be retried.
  await clearLocalSelfies(userId);
  await clearLocalChats(userId);
  const scoped = [
    "breaksy.journeys.v1", "breaksy.friendships.v1", "breaksy.play-guide.v1",
    "breaksy.premium.v2", "breaksy.trial-start.v1", "breaksy.local-coach.v1",
    "breakc.progression.v1", "breaksy.coach-chats.v2", "quitbuddy.outbox.v1",
  ].flatMap((prefix) => [`${prefix}:${userId}`, `${prefix}:${encodeURIComponent(userId)}`]);
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((key) => scoped.includes(key) || key.startsWith(`quitbuddy.cache.v1:${userId}:`)));

  const analytics = await storage.getItem<string>("breaksy.analytics.queue.v1", "[]");
  let remaining: { user_id?: string }[] = [];
  try { remaining = JSON.parse(analytics || "[]").filter((event: { user_id?: string }) => event.user_id !== userId); } catch { /* Discard unreadable queued events. */ }
  if (!(await storage.setItem("breaksy.analytics.queue.v1", JSON.stringify(remaining)))) throw new Error("Local activity could not be removed.");
  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    const id = encodeURIComponent(userId);
    for (const key of [`breaksy.run.v1.${id}`, `breaksy.run.v1.${id}.sound`, `breaksy:crush:v1:${id}`]) localStorage.removeItem(key);
  }
}
