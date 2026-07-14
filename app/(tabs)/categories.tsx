import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Card, Chip, Dialog, FAB, Portal, Switch, Text, TextInput, useTheme } from "react-native-paper";
import { api, apiErrorMessage } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";
import { Category } from "@/types/domain";

type DialogMode = "category" | "detail" | null;

export default function CategoriesScreen() {
  const theme = useTheme();
  const user = useAuthStore(s => s.user);
  const language = useSettingsStore(s => s.language);
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [target, setTarget] = useState<Category | null>(null);
  const [mode, setMode] = useState<DialogMode>(null);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📁");
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = () => api.get("/categories", { params: { include_inactive: true } }).then(({ data }) => setItems(data));

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  function requirePro(action: () => void) {
    if (user?.plan !== "pro") {
      Alert.alert(t(language, "premiumRequired"), "Upgrade to add unlimited custom categories and details.");
      return;
    }
    action();
  }

  async function submit() {
    setSubmitting(true);
    try {
      if (mode === "detail" && target) {
        await api.post(`/categories/${target.id}/details`, { name });
      } else if (mode === "category") {
        await api.post("/categories", { name, emoji });
      }
      setMode(null);
      setTarget(null);
      setName("");
      await load();
    } catch (error: any) {
      setMode(null);
      setTarget(null);
      setName("");
      if (error.response?.status === 403) {
        Alert.alert(t(language, "premiumRequired"), apiErrorMessage(error, "Premium required."));
      } else {
        Alert.alert("Error", "Failed to add category or detail.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function toggle(item: Category) {
    setTogglingId(item.id);
    try {
      await api.patch(`/categories/${item.id}`, { is_active: !item.is_active });
      await load();
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <>
      <ScrollView contentContainerStyle={[styles.page, { backgroundColor: theme.colors.background }]}>
        <Text variant="headlineMedium">Category Management</Text>
        <Text>Toggle visibility or organize the labels your voice assistant recognizes.</Text>
        {loading && <ActivityIndicator accessibilityLabel="Loading categories" />}
        {items.map(item => (
          <Card
            key={item.id}
            style={[styles.card, { opacity: item.is_active ? 1 : 0.8 }]}
            onPress={() => setExpanded(expanded === item.id ? null : item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.details.length} details`}
            accessibilityHint={expanded === item.id ? "Double tap to collapse" : "Double tap to expand"}
            accessibilityState={{ expanded: expanded === item.id }}
          >
            <Card.Title
              title={`${item.emoji}  ${item.name}`}
              subtitle={`${item.details.length} details`}
              right={() => togglingId === item.id ? <ActivityIndicator accessibilityLabel="Updating" style={styles.toggleLoader} /> : <Switch value={item.is_active} onValueChange={() => toggle(item)} accessibilityLabel={`${item.is_active ? "Hide" : "Show"} ${item.name}`} />}
            />
            {expanded === item.id && (
              <Card.Content>
                <View style={styles.wrap}>
                  {item.details.map(detail => (
                    <Chip key={detail.id}>{detail.name}</Chip>
                  ))}
                  <Chip style={styles.chip} hitSlop={styles.chipHitSlop} icon="plus" onPress={() => requirePro(() => { setTarget(item); setMode("detail"); })}>
                    Add detail
                  </Chip>
                </View>
              </Card.Content>
            )}
          </Card>
        ))}
      </ScrollView>
      <FAB icon="plus" label="Add Category" style={styles.fab} onPress={() => requirePro(() => setMode("category"))} />
      <Portal>
        <Dialog visible={!!mode} onDismiss={() => setMode(null)}>
          <Dialog.Title>{mode === "detail" ? `Add detail to ${target?.name}` : "Add category"}</Dialog.Title>
          <Dialog.Content style={styles.dialog}>
            {mode === "category" && <TextInput accessibilityLabel="Emoji" label="Emoji" value={emoji} onChangeText={setEmoji} />}
            <TextInput accessibilityLabel="Name" label="Name" value={name} onChangeText={setName} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button contentStyle={styles.touch} disabled={submitting} onPress={() => setMode(null)}>Cancel</Button>
            <Button contentStyle={styles.touch} loading={submitting} disabled={submitting || !name.trim()} onPress={submit}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 100, gap: 16 },
  card: { borderRadius: 20 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 48, justifyContent: "center" },
  chipHitSlop: { top: 8, bottom: 8 },
  fab: { position: "absolute", right: 20, bottom: 80 },
  dialog: { gap: 12 },
  touch: { minHeight: 48 },
  toggleLoader: { marginRight: 8 }
});
