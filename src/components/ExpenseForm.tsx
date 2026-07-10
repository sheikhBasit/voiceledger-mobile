import { ScrollView, StyleSheet, View } from "react-native";
import { Button, Chip, Text, TextInput, useTheme } from "react-native-paper";
import { Category } from "@/types/domain";
import { colors } from "@/theme/tokens";
import { useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";

type Props = { amount: string; note: string; categoryId: string | null; detailId: string | null; categories: Category[]; onAmount(v: string): void; onNote(v: string): void; onCategory(v: string): void; onDetail(v: string | null): void; onSave(): void; onDiscard(): void };

export function ExpenseForm(props: Props) {
  const theme=useTheme();
  const language=useSettingsStore(s=>s.language);
  const selected = props.categories.find((item) => item.id === props.categoryId);
  return <ScrollView contentContainerStyle={[styles.page,{backgroundColor:theme.colors.background}]} keyboardShouldPersistTaps="handled">
    <View style={[styles.card,{backgroundColor:theme.colors.surface}]}>
      <Text variant="labelLarge">{t(language,"amount").toUpperCase()}</Text>
      <TextInput accessibilityLabel={t(language,"amount")} value={props.amount} onChangeText={props.onAmount} keyboardType="decimal-pad" mode="flat" style={[styles.amount,{backgroundColor:theme.colors.surface}]}/>
      <TextInput accessibilityLabel={t(language,"note")} label={t(language,"note")} value={props.note} onChangeText={props.onNote}/>
    </View>
    <Text variant="labelLarge">{t(language,"selectCategory")}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {props.categories.map((item) => (
        <Chip
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`${item.name} category`}
          selected={item.id === props.categoryId}
          onPress={() => props.onCategory(item.id)}
          style={styles.chip}
          hitSlop={styles.chipHitSlop}
        >
          {item.emoji} {item.name}
        </Chip>
      ))}
    </ScrollView>
    {selected && (
      <>
        <Text variant="labelLarge">{t(language,"detailOptional")}</Text>
        <View style={styles.wrap}>
          <Chip
            accessibilityRole="button"
            accessibilityLabel={`${t(language,"none")} detail`}
            style={styles.chip}
            hitSlop={styles.chipHitSlop}
            selected={!props.detailId}
            onPress={() => props.onDetail(null)}
          >
            {t(language,"none")}
          </Chip>
          {selected.details.map((item) => (
            <Chip
              accessibilityRole="button"
              accessibilityLabel={`${item.name} detail`}
              style={styles.chip}
              hitSlop={styles.chipHitSlop}
              key={item.id}
              selected={item.id === props.detailId}
              onPress={() => props.onDetail(item.id)}
            >
              {item.name}
            </Chip>
          ))}
        </View>
      </>
    )}
    <View style={styles.actions}>
      <Button
        accessibilityRole="button"
        accessibilityLabel={t(language,"discard")}
        contentStyle={styles.touch}
        mode="outlined"
        onPress={props.onDiscard}
      >
        {t(language,"discard")}
      </Button>
      <Button
        accessibilityRole="button"
        accessibilityLabel={t(language,"save")}
        contentStyle={styles.touch}
        mode="contained"
        disabled={!props.categoryId||!Number.isFinite(Number(props.amount))||Number(props.amount)<=0}
        onPress={props.onSave}
      >
        {t(language,"save")}
      </Button>
    </View>
  </ScrollView>;
}
const styles = StyleSheet.create({page:{padding:20,gap:16,backgroundColor:colors.background,flexGrow:1},card:{padding:24,borderRadius:20,gap:16,backgroundColor:colors.surface},amount:{fontSize:32,textAlign:"center",backgroundColor:colors.surface},row:{gap:12},wrap:{flexDirection:"row",gap:8,flexWrap:"wrap"},chip:{minHeight:48,justifyContent:"center"},chipHitSlop:{top:8,bottom:8},actions:{flexDirection:"row",justifyContent:"flex-end",gap:12,marginTop:"auto"},touch:{minHeight:48}});
