import { useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, View } from "react-native";
import { Button, IconButton, Text, useTheme } from "react-native-paper";
import { localDay } from "@/lib/date";

type Props = { visible: boolean; value: string; onSelect(day: string): void; onClose(): void };

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const CARD_WIDTH = 320;
const PADDING = 16;
const CELL = (CARD_WIDTH - PADDING * 2) / 7;

export function DatePickerModal({ visible, value, onSelect, onClose }: Props) {
  const theme = useTheme();
  const [y, m] = value.split("-").map(Number);
  const [view, setView] = useState({ year: y, month: m });
  const viewYear = view.year, viewMonth = view.month;
  const first = new Date(viewYear, viewMonth - 1, 1);
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const startOffset = first.getDay();
  const todayStr = localDay(new Date());
  const cells: (number | null)[] = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const gridOpacity = useRef(new Animated.Value(1)).current;

  function open() {
    setView({ year: y, month: m });
    scale.setValue(0.9);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 8 }),
      Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  }

  useEffect(() => {
    gridOpacity.setValue(0);
    Animated.timing(gridOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [viewYear, viewMonth]);

  const now = new Date();
  const isCurrentMonth = viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;

  function shiftMonth(delta: number) {
    if (delta > 0 && isCurrentMonth) return;
    const next = new Date(viewYear, viewMonth - 1 + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() + 1 });
  }

  function pick(day: number, dayStr: string) {
    if (dayStr > todayStr) return;
    onSelect(dayStr);
    onClose();
  }

  return (
    <Modal transparent animationType="fade" visible={visible} onShow={open} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close date picker">
        <Animated.View style={[styles.card, { backgroundColor: theme.colors.surface, opacity, transform: [{ scale }] }]}>
          <Pressable onPress={() => {}}>
            <View style={styles.header}>
              <IconButton accessibilityLabel="Previous month" icon="chevron-left" onPress={() => shiftMonth(-1)} />
              <Text variant="titleMedium">{first.toLocaleString(undefined, { month: "long", year: "numeric" })}</Text>
              <IconButton accessibilityLabel="Next month" icon="chevron-right" disabled={isCurrentMonth} onPress={() => shiftMonth(1)} />
            </View>
            <View style={styles.weekRow}>
              {WEEKDAYS.map((d, i) => <Text key={i} variant="labelSmall" style={styles.weekday}>{d}</Text>)}
            </View>
            <Animated.View style={[styles.grid, { opacity: gridOpacity }]}>
              {cells.map((day, index) => {
                if (day == null) return <View key={index} style={styles.cell} />;
                const dayStr = `${viewYear}-${String(viewMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isSelected = dayStr === value;
                const isToday = dayStr === todayStr;
                const isFuture = dayStr > todayStr;
                return (
                  <Pressable key={index} disabled={isFuture} accessibilityRole="button" accessibilityLabel={`${dayStr}${isSelected ? ", selected" : ""}${isFuture ? ", unavailable" : ""}`} onPress={() => pick(day, dayStr)} style={({ pressed }) => [styles.cell, isSelected && { backgroundColor: theme.colors.primary }, pressed && !isFuture && { transform: [{ scale: 0.85 }] }]}>
                    <Text style={[isFuture ? { opacity: 0.3 } : null, isToday && !isSelected ? { color: theme.colors.primary, fontWeight: "700" } : null, isSelected ? { color: theme.colors.onPrimary } : null]}>{day}</Text>
                  </Pressable>
                );
              })}
            </Animated.View>
            <Button onPress={() => { onSelect(todayStr); onClose(); }}>Today</Button>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,.5)", alignItems: "center", justifyContent: "center" },
  card: { width: CARD_WIDTH, borderRadius: 20, padding: PADDING, gap: 8 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  weekRow: { flexDirection: "row" },
  weekday: { width: CELL, textAlign: "center", opacity: 0.6 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: CELL, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20 },
});
