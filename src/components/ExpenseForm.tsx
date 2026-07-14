import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text, TextInput, useTheme } from "react-native-paper";
import { Category } from "@/types/domain";
import { colors } from "@/theme/tokens";
import { useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";
import { localDay } from "@/lib/date";
import { DatePickerModal } from "@/components/DatePickerModal";

type Props = { amount: string; note: string; categoryId: string | null; detailId: string | null; categories: Category[]; categoriesLoading?: boolean; saving?: boolean; transcript?: string; error?: string; kind?: "expense" | "income"; date?: string; hideActions?: boolean; saveDisabled?: boolean; bare?: boolean; onKind?(v: "expense" | "income"): void; onAmount(v: string): void; onNote(v: string): void; onCategory(v: string): void; onDetail(v: string | null): void; onDate?(v: string): void; onTranscript?(v: string): void; onReanalyze?(): void; onRetryRecording?(): void; onSave(): void; onDiscard(): void };

export function ExpenseForm(props: Props) {
  const theme=useTheme();
  const language=useSettingsStore(s=>s.language);
  const kind = props.kind ?? "expense";
  const visible = props.categories.filter((item) => item.kind === kind);
  const selected = visible.find((item) => item.id === props.categoryId);
  const [pickerOpen,setPickerOpen]=useState(false);
  const date = props.date ?? localDay(new Date());
  const content = <>
    {props.onDate && (
      <Pressable accessibilityRole="button" accessibilityLabel={`Date: ${date}`} onPress={()=>setPickerOpen(true)} style={styles.dateRow}>
        <Text variant="labelLarge">📅 {date}</Text>
      </Pressable>
    )}
    {props.onDate && (
      <DatePickerModal visible={pickerOpen} value={date} onSelect={props.onDate} onClose={()=>setPickerOpen(false)} />
    )}
    {props.onKind && (
      <SegmentedButtons
        value={kind}
        onValueChange={(v) => props.onKind?.(v as "expense" | "income")}
        buttons={[{value:"expense",label:"Expense"},{value:"income",label:"Income"}]}
      />
    )}
    <View style={[styles.card,{backgroundColor:theme.colors.surface}]}>
      <Text variant="labelLarge">{t(language,"amount").toUpperCase()}</Text>
      <TextInput accessibilityLabel={t(language,"amount")} value={props.amount} onChangeText={props.onAmount} keyboardType="decimal-pad" mode="flat" style={[styles.amount,{backgroundColor:theme.colors.surface}]}/>
      <TextInput accessibilityLabel={t(language,"note")} label={t(language,"note")} value={props.note} onChangeText={props.onNote}/>
    </View>
    <Text variant="labelLarge">{selected ? `${t(language,"selectCategory")}: ${selected.emoji} ${selected.name}` : t(language,"selectCategory")}</Text>
    {props.categoriesLoading ? <ActivityIndicator accessibilityLabel="Loading categories" style={styles.row} /> : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emojiRow}>
      {visible.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`${item.name} category`}
          accessibilityState={{selected:item.id===props.categoryId}}
          onPress={() => props.onCategory(item.id)}
          hitSlop={12}
          style={styles.emojiButton}
        >
          <Text style={[styles.emoji, item.id===props.categoryId && styles.emojiSelected]}>{item.emoji}</Text>
          {kind==="income" && <Text variant="labelSmall" numberOfLines={1} style={[styles.emojiLabel, item.id===props.categoryId && styles.emojiLabelSelected]}>{item.name}</Text>}
        </Pressable>
      ))}
    </ScrollView>
    )}
    {selected && selected.details.length > 0 && (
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
    {props.transcript !== undefined && (
      <View style={[styles.card,{backgroundColor:theme.colors.surface}]}>
        <Text variant="labelLarge">{t(language,"transcript")}</Text>
        <TextInput accessibilityLabel={t(language,"transcript")} value={props.transcript} onChangeText={props.onTranscript} multiline mode="flat" style={{backgroundColor:theme.colors.surface}}/>
        <View style={styles.transcriptActions}>
          {props.onRetryRecording && <Button contentStyle={styles.touch} mode="outlined" onPress={props.onRetryRecording}>{t(language,"recordAgain")}</Button>}
          {props.onReanalyze && <Button contentStyle={styles.touch} mode="contained-tonal" loading={props.categoriesLoading} disabled={props.categoriesLoading} onPress={props.onReanalyze}>{t(language,"reanalyze")}</Button>}
        </View>
      </View>
    )}
    {props.error && <View style={[styles.errorBanner,{backgroundColor:theme.colors.errorContainer}]}><Text accessibilityLiveRegion="assertive" style={{color:theme.colors.onErrorContainer}}>{props.error}</Text></View>}
    {!props.hideActions && (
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
        loading={props.saving}
        disabled={props.saving||!props.categoryId||!Number.isFinite(Number(props.amount))||Number(props.amount)<=0||props.saveDisabled}
        onPress={props.onSave}
      >
        {t(language,"save")}
      </Button>
    </View>
    )}
  </>;
  if (props.bare) return <View style={styles.bareWrap}>{content}</View>;
  return <ScrollView contentContainerStyle={[styles.page,{backgroundColor:theme.colors.background}]} keyboardShouldPersistTaps="handled">{content}</ScrollView>;
}
const styles = StyleSheet.create({page:{padding:20,gap:16,backgroundColor:colors.background,flexGrow:1},bareWrap:{gap:16},card:{padding:24,borderRadius:20,gap:16,backgroundColor:colors.surface},errorBanner:{padding:12,borderRadius:12},amount:{fontSize:32,textAlign:"center",backgroundColor:colors.surface},row:{gap:12},emojiRow:{gap:20,paddingVertical:4},emojiButton:{alignItems:"center",gap:2,minWidth:40},emoji:{fontSize:36,opacity:.4},emojiSelected:{opacity:1,transform:[{scale:1.3}]},emojiLabel:{opacity:.6},emojiLabelSelected:{opacity:1,fontWeight:"700"},wrap:{flexDirection:"row",gap:8,flexWrap:"wrap"},chip:{minHeight:48,justifyContent:"center"},chipHitSlop:{top:8,bottom:8},transcriptActions:{flexDirection:"row",gap:12},actions:{flexDirection:"row",justifyContent:"flex-end",gap:12,marginTop:"auto"},touch:{minHeight:48},dateRow:{alignSelf:"flex-start",paddingVertical:4}});
