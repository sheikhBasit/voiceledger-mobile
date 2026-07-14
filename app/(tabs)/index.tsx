import { useEffect, useState } from "react";
import { Dimensions, Pressable, StyleSheet, View } from "react-native";
import { ActivityIndicator, FAB, IconButton, Text, useTheme } from "react-native-paper";
import { router } from "expo-router";
import { api } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";
import { localMonth } from "@/lib/date";
import { colors, darkColors } from "@/theme/tokens";
import { Category } from "@/types/domain";
import { DatePickerModal } from "@/components/DatePickerModal";

const width = Math.min(Dimensions.get("window").width, 600);
const BUBBLE = 48;
const CENTER = 190;

function ringPosition(index: number, count: number, radius: number) {
  const angle = (index / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
  return { left: width / 2 - BUBBLE / 2 + Math.cos(angle) * radius, top: width / 2 - BUBBLE / 2 + Math.sin(angle) * radius };
}

export default function HomeScreen() {
  const theme = useTheme();
  const { user, ready } = useAuthStore();
  const store = useExpenseStore();
  const language = useSettingsStore((s) => s.language);
  const palette = theme.dark ? darkColors : colors;
  const balance = Number(store.incomeTotal) - Number(store.total);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace("/auth");
    if (user) store.load();
  }, [ready, user, store.month]);
  useEffect(() => {
    if (user) api.get("/categories").then(({ data }) => setCategories(data));
  }, [user]);

  function shift(delta: number) {
    const [y, m] = store.month.split("-").map(Number);
    store.setMonth(localMonth(new Date(y, m - 1 + delta, 1)));
  }

  if (!ready || !user) return <View style={styles.center}><ActivityIndicator accessibilityLabel="Loading" /></View>;

  const expenseCategories = categories.filter((item) => item.kind === "expense");
  const radius = Math.min(Math.max(width * 0.42, 150), width / 2 - BUBBLE / 2 - 6);

  return (
    <View style={[styles.page, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <IconButton accessibilityRole="button" accessibilityLabel="Previous month" icon="chevron-left" size={32} onPress={() => shift(-1)} />
        <Pressable accessibilityRole="button" accessibilityLabel="Pick month" onPress={() => setPickerOpen(true)}>
          <Text variant="titleLarge">{store.month}</Text>
        </Pressable>
        <IconButton accessibilityRole="button" accessibilityLabel="Next month" icon="chevron-right" size={32} onPress={() => shift(1)} />
        <DatePickerModal visible={pickerOpen} value={`${store.month}-01`} onSelect={(day) => store.setMonth(day.slice(0, 7))} onClose={() => setPickerOpen(false)} />
      </View>
      <View style={styles.orbit}>
        <View style={[styles.total, { backgroundColor: theme.colors.surface }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Add income. In total ${store.incomeTotal}`} onPress={() => router.push({ pathname: "/manual", params: { kind: "income" } })}>
            <Text maxFontSizeMultiplier={1.1} variant="labelMedium" style={{ color: palette.success }}>{t(language, "in")}</Text>
            <Text maxFontSizeMultiplier={1.1} variant="titleMedium" style={{ color: palette.success }}>{Number(store.incomeTotal).toLocaleString()}</Text>
          </Pressable>
          <View style={styles.divider} />
          <Text maxFontSizeMultiplier={1.1} variant="labelMedium" style={{ color: theme.colors.error }}>{t(language, "out")}</Text>
          <Text maxFontSizeMultiplier={1.1} variant="titleMedium" style={{ color: theme.colors.error }}>{Number(store.total).toLocaleString()}</Text>
          <View style={styles.divider} />
          <Text maxFontSizeMultiplier={1.1} variant="labelMedium" style={{ color: balance >= 0 ? palette.success : theme.colors.error }}>{t(language, "balance")}</Text>
          <Text maxFontSizeMultiplier={1.1} variant="titleMedium" style={{ color: balance >= 0 ? palette.success : theme.colors.error }}>{balance.toLocaleString()}</Text>
        </View>
        {expenseCategories.map((item, index) => (
          <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Add ${item.name} expense`} onPress={() => router.push({ pathname: "/manual", params: { categoryId: item.id, kind: "expense" } })} style={({ pressed }) => [styles.bubble, { backgroundColor: theme.colors.surfaceVariant }, ringPosition(index, expenseCategories.length, radius), pressed && { transform: [{ scale: 0.85 }] }]}>
            <Text maxFontSizeMultiplier={1.2} variant="headlineSmall">{item.emoji}</Text>
          </Pressable>
        ))}
      </View>
      <FAB accessibilityRole="button" accessibilityLabel="Record an expense by voice" icon="microphone" size="medium" style={styles.fab} onPress={() => router.push("/voice")} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  orbit: { width, height: width, alignSelf: "center", position: "relative", marginTop: width * 0.1 },
  total: { position: "absolute", width: CENTER, height: CENTER, borderRadius: CENTER / 2, left: width / 2 - CENTER / 2, top: width / 2 - CENTER / 2, alignItems: "center", justifyContent: "center", zIndex: 2, gap: 1 },
  divider: { width: 60, height: 1, backgroundColor: "rgba(128,128,128,.3)", marginVertical: 3 },
  bubble: { position: "absolute", width: BUBBLE, height: BUBBLE, borderRadius: BUBBLE / 2, alignItems: "center", justifyContent: "center" },
  fab: { position: "absolute", right: 20, bottom: 32 },
});
