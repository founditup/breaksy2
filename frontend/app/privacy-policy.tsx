import { Ionicons } from "@expo/vector-icons";
import Head from "expo-router/head";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useToast } from "@/src/components/Toast";
import policy from "@/src/content/privacy-policy.json";
import { useTheme } from "@/src/context/ThemeContext";
import { fonts, spacing } from "@/src/theme";

const CONTACT_LINKS: Record<string, string> = {
  "Breaksy24@gmail.com": "mailto:Breaksy24@gmail.com",
  "www.Breaksy.co": "https://www.Breaksy.co",
};

export default function PrivacyPolicy() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const toast = useToast();

  const renderBlock = (block: { type: string; text: string }, index: number) => (
    <Text
      key={index}
      selectable
      accessibilityRole={block.type === "subheading" ? "header" : undefined}
      style={[
        styles.paragraph,
        { color: colors.onSurfaceSecondary },
        block.type === "subheading" && [styles.subheading, { color: colors.onSurface }],
      ]}
    >
      {block.text.split(/(Breaksy24@gmail\.com|www\.Breaksy\.co)/g).map((part, partIndex) => (
        CONTACT_LINKS[part] ? (
          <Text
            key={partIndex}
            accessibilityRole="link"
            style={{ color: colors.brand, textDecorationLine: "underline" }}
            onPress={() => void Linking.openURL(CONTACT_LINKS[part]).catch(() => {
              toast.show("Unable to open this link. Please try your email app or browser.", "error");
            })}
          >
            {part}
          </Text>
        ) : part
      ))}
    </Text>
  );

  return (
    <View testID="privacy-policy-screen" style={[styles.screen, { backgroundColor: colors.surfaceSecondary }]}>
      <Head><title>Privacy Policy | Breaksy</title></Head>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm, borderBottomColor: colors.border }]}>
        <Pressable
          testID="privacy-policy-back-btn"
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.backButton}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/auth")}
        >
          <Ionicons name="arrow-back" size={22} color={colors.onSurface} />
        </Pressable>
        <Text accessibilityRole="header" style={[styles.headerTitle, { color: colors.onSurface }]}>{policy.title}</Text>
        <View style={styles.backButton} />
      </View>
      <ScrollView testID="privacy-policy-scroll" contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.document}>
          <Text selectable style={[styles.brand, { color: colors.brand }]}>Breaksy</Text>
          <Text selectable style={[styles.dates, { color: colors.muted }]}>
            Effective Date: {policy.effectiveDate}{"\n"}Last Updated: {policy.lastUpdated}
          </Text>
          {policy.introduction.map(renderBlock)}
          {policy.sections.map((section) => (
            <View key={section.id} testID={`privacy-policy-section-${section.id}`} style={styles.section}>
              <Text selectable accessibilityRole="header" style={[styles.sectionTitle, { color: colors.onSurface }]}>{section.title}</Text>
              {section.blocks.map(renderBlock)}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingBottom: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  backButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontFamily: fonts.regular, fontSize: 18, lineHeight: 26, fontWeight: "800" },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  document: { width: "100%", maxWidth: 800, alignSelf: "center", gap: spacing.md },
  brand: { fontFamily: fonts.regular, fontSize: 24, lineHeight: 32, fontWeight: "800" },
  dates: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 22, marginBottom: spacing.sm },
  paragraph: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 25, flexShrink: 1 },
  section: { gap: spacing.md, marginTop: spacing.lg },
  sectionTitle: { fontFamily: fonts.regular, fontSize: 19, lineHeight: 28, fontWeight: "800" },
  subheading: { fontSize: 16, lineHeight: 25, fontWeight: "700", marginTop: spacing.sm },
});
