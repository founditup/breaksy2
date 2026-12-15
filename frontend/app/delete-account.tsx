import { Ionicons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { api } from "@/src/api/client";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/context/ThemeContext";
import { clearLocalAccountData } from "@/src/features/account/local-data";
import { fonts, radius, spacing } from "@/src/theme";

export default function DeleteAccount() {
  const { user, loading, clearDeletedAccount } = useAuth();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [confirmation, setConfirmation] = useState("");
  const [phase, setPhase] = useState<"confirm" | "deleting" | "deleted">("confirm");
  const [error, setError] = useState("");
  const [cleaning, setCleaning] = useState(false);
  const [cleanupError, setCleanupError] = useState(false);
  const ownerId = useRef(user?.id);
  const inFlight = useRef(false);
  if (user?.id && !ownerId.current) ownerId.current = user.id;
  const busy = phase === "deleting" || cleaning;

  useEffect(() => {
    if (!busy) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => subscription.remove();
  }, [busy]);

  const cleanDevice = async () => {
    setCleaning(true);
    setCleanupError(false);
    try {
      await clearDeletedAccount();
      await clearLocalAccountData(ownerId.current!);
    } catch {
      setCleanupError(true);
    } finally { setCleaning(false); }
  };

  const removeAccount = async () => {
    if (inFlight.current || confirmation !== "DELETE" || !user) return;
    inFlight.current = true;
    setPhase("deleting");
    setError("");
    try {
      const result = await api("/account", { method: "DELETE", body: JSON.stringify({ confirmation }) });
      if (result.deleted !== true) throw new Error("Deletion was not confirmed. Please try again or contact Breaksy24@gmail.com.");
      setPhase("deleted");
      await cleanDevice();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Your account could not be deleted. Please try again.");
      setPhase("confirm");
    } finally { inFlight.current = false; }
  };

  if (loading) return <View style={[styles.loading, { backgroundColor: colors.surfaceSecondary }]}><ActivityIndicator color={colors.brand} /></View>;
  if (!user && phase !== "deleted") return <Redirect href="/auth" />;

  return (
    <View testID="delete-account-screen" style={[styles.screen, { backgroundColor: colors.surfaceSecondary }]}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm, borderBottomColor: colors.border }]}>
        <Pressable
          testID="delete-account-back"
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={busy}
          style={styles.iconButton}
          onPress={() => phase === "deleted" ? router.replace("/auth") : router.canGoBack() ? router.back() : router.replace("/(tabs)/profile")}
        >
          <Ionicons name="arrow-back" size={22} color={busy ? colors.muted : colors.onSurface} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Delete account</Text>
        <View style={styles.iconButton} />
      </View>
      <KeyboardAwareScrollView keyboardShouldPersistTaps="handled" bottomOffset={24} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.content}>
          {phase === "deleted" ? (
            <>
              <Ionicons name="checkmark-circle-outline" size={40} color={colors.brand} />
              <Text accessibilityRole="header" style={[styles.title, { color: colors.onSurface }]}>Account deleted</Text>
              <Text style={[styles.body, { color: colors.onSurfaceSecondary }]}>Your Breaksy account and profile have been removed.</Text>
              {cleaning && <ActivityIndicator accessibilityLabel="Removing local account data" color={colors.brand} />}
              {cleanupError && (
                <>
                  <Text accessibilityRole="alert" style={[styles.body, { color: colors.error }]}>Your account is deleted, but some data could not be removed from this device. Retry cleanup before leaving.</Text>
                  <Pressable testID="retry-account-cleanup" style={[styles.button, { borderColor: colors.error }]} onPress={() => void cleanDevice()} disabled={cleaning} accessibilityRole="button">
                    <Text style={[styles.buttonLabel, { color: colors.error }]}>Retry device cleanup</Text>
                  </Pressable>
                </>
              )}
              <Text style={[styles.body, { color: colors.muted }]}>App Store and Google Play subscriptions must be cancelled separately. Local data saved on other devices must be removed there.</Text>
              <Pressable testID="deleted-account-done" style={[styles.button, { backgroundColor: colors.brand }]} onPress={() => router.replace("/auth")} disabled={cleaning} accessibilityRole="button">
                <Text style={[styles.buttonLabel, { color: "#fff" }]}>Back to sign in</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Ionicons name="trash-outline" size={36} color={colors.error} />
              <Text accessibilityRole="header" style={[styles.title, { color: colors.onSurface }]}>Delete Account & Profile</Text>
              <Text selectable style={[styles.body, { color: colors.muted }]}>{user?.email || `@${user?.username}`}</Text>
              <Text style={[styles.body, { color: colors.onSurfaceSecondary }]}>This permanently removes your account, profile, recovery records, posts, comments, messages and uploaded media. Private photos, Buddy conversations and cached progress on this device will also be removed. This cannot be undone.</Text>
              <Text style={[styles.body, { color: colors.onSurfaceSecondary }]}>Groups with other members will be passed to another member. Groups with no other members will be deleted. Billing audit records may be retained without your profile link.</Text>
              <View style={[styles.notice, { borderColor: colors.border }]}>
                <Ionicons name="information-circle-outline" size={22} color={colors.brand} />
                <Text style={[styles.noticeText, { color: colors.onSurfaceSecondary }]}>Deleting your account does not cancel paid subscriptions. Cancel through App Store or Google Play separately. Local data on other devices must be removed there.</Text>
              </View>
              <Pressable testID="delete-account-manage-subscription" onPress={() => router.push("/premium")} disabled={busy} accessibilityRole="button" style={styles.link}>
                <Text style={[styles.body, { color: colors.brand }]}>Manage subscription</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.brand} />
              </Pressable>
              <Text style={[styles.body, { color: colors.onSurface }]}>Type DELETE to confirm</Text>
              <TextInput
                testID="delete-account-confirmation"
                accessibilityLabel="Type DELETE to confirm account deletion"
                value={confirmation}
                onChangeText={setConfirmation}
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!busy}
                placeholder="DELETE"
                placeholderTextColor={colors.muted}
                style={[styles.input, { color: colors.onSurface, backgroundColor: colors.card, borderColor: colors.border }]}
              />
              {!!error && <Text testID="delete-account-error" accessibilityRole="alert" style={[styles.body, { color: colors.error }]}>{error}</Text>}
              <Pressable
                testID="confirm-delete-account"
                accessibilityRole="button"
                accessibilityLabel="Permanently delete my account and profile"
                accessibilityState={{ disabled: busy || confirmation !== "DELETE", busy }}
                disabled={busy || confirmation !== "DELETE"}
                style={[styles.button, { backgroundColor: colors.error, opacity: busy || confirmation !== "DELETE" ? 0.5 : 1 }]}
                onPress={() => void removeAccount()}
              >
                {busy ? <ActivityIndicator color="#fff" /> : <Ionicons name="trash-outline" size={20} color="#fff" />}
                <Text style={[styles.buttonLabel, { color: "#fff" }]}>{busy ? "Deleting account..." : "Delete my account permanently"}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" testID="cancel-delete-account" disabled={busy} onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/profile")} style={styles.button}>
                <Text style={[styles.buttonLabel, { color: colors.onSurface }]}>Keep my account</Text>
              </Pressable>
            </>
          )}
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingBottom: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: fonts.regular, fontSize: 18, fontWeight: "800" },
  scroll: { flexGrow: 1, padding: spacing.lg },
  content: { width: "100%", maxWidth: 640, alignSelf: "center", gap: spacing.md },
  title: { fontFamily: fonts.regular, fontSize: 24, lineHeight: 34, fontWeight: "800" },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23 },
  notice: { borderWidth: 1, borderRadius: radius.sm, padding: spacing.md, flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  noticeText: { flex: 1, fontFamily: fonts.regular, fontSize: 13, lineHeight: 21 },
  link: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  input: { minHeight: 52, borderWidth: 1, borderRadius: radius.sm, padding: spacing.md, fontFamily: fonts.regular, fontSize: 16 },
  button: { minHeight: 52, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: "transparent", padding: spacing.md, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  buttonLabel: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, textAlign: "center", fontWeight: "700" },
});
