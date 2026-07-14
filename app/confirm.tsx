import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, IconButton, Text, TextInput, useTheme } from "react-native-paper";
import { router, useLocalSearchParams } from "expo-router";
import { ExpenseForm } from "@/components/ExpenseForm";
import { DatePickerModal } from "@/components/DatePickerModal";
import { api, apiErrorMessage } from "@/api/client";
import { localDay } from "@/lib/date";
import { useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { t } from "@/theme/strings";
import { Category } from "@/types/domain";
import { Language } from "@/stores/settingsStore";

type Item = { amount: string; note: string; merchant: string | null; confidence: number | null; categoryId: string | null; detailId: string | null };
const blankItem: Item = { amount: "", note: "", merchant: null, confidence: null, categoryId: null, detailId: null };

function ExpenseRow(props:{item:Item;expanded:boolean;canDelete:boolean;categories:Category[];categoriesLoading?:boolean;saveDisabled?:boolean;language:Language;onToggle():void;onDelete():void;onAmount(v:string):void;onNote(v:string):void;onCategory(id:string):void;onDetail(id:string|null):void}){
  const theme=useTheme();
  const category=props.categories.find(c=>c.id===props.item.categoryId);
  return <View style={[styles.row,{backgroundColor:theme.colors.surface}]}>
    <Pressable accessibilityRole="button" accessibilityLabel={category?`${category.name}, ${props.item.amount}`:"Select category"} onPress={props.onToggle} style={styles.rowHeader}>
      <Text variant="titleMedium" style={styles.rowLabel} numberOfLines={1}>{category?`${category.emoji} ${category.name}`:t(props.language,"selectCategory")}</Text>
      <Text variant="titleMedium">{Number(props.item.amount||0).toLocaleString()}</Text>
      {props.canDelete && <IconButton icon="close" size={18} accessibilityLabel="Remove item" onPress={props.onDelete}/>}
    </Pressable>
    {props.expanded && (
      <View style={styles.rowBody}>
        <ExpenseForm
          bare
          hideActions
          amount={props.item.amount}
          note={props.item.note}
          categoryId={props.item.categoryId}
          detailId={props.item.detailId}
          categories={props.categories}
          categoriesLoading={props.categoriesLoading}
          saveDisabled={props.saveDisabled}
          onAmount={props.onAmount}
          onNote={props.onNote}
          onCategory={props.onCategory}
          onDetail={props.onDetail}
          onSave={()=>{}}
          onDiscard={()=>{}}
        />
      </View>
    )}
  </View>;
}

export default function ConfirmScreen(){const theme=useTheme();const {transcript:initialTranscript}=useLocalSearchParams<{transcript:string}>();const user=useAuthStore(s=>s.user);const language=useSettingsStore(s=>s.language);const addExpense=useExpenseStore(s=>s.addExpense);const [categories,setCategories]=useState<Category[]>([]);const [parsing,setParsing]=useState(true);const [saving,setSaving]=useState(false);const [transcript,setTranscript]=useState(initialTranscript);const currency=user?.currency??"PKR";const [date,setDate]=useState(localDay(new Date()));const [pickerOpen,setPickerOpen]=useState(false);const [items,setItems]=useState<Item[]>([blankItem]);const [expandedIndex,setExpandedIndex]=useState<number|null>(0);const [error,setError]=useState("");
function updateItem(index:number,patch:Partial<Item>){setItems(current=>current.map((item,i)=>i===index?{...item,...patch}:item))}
function removeItem(index:number){setItems(current=>current.filter((_,i)=>i!==index));setExpandedIndex(current=>current===null?null:current===index?null:current>index?current-1:current)}
async function reanalyze(cats:Category[]){setParsing(true);setError("");try{const {data}=await api.post("/expenses/parse",{transcript,language});const mapped:Item[]=data.items.map((raw:any)=>{const category=cats.find(item=>item.name===raw.category);return {amount:String(raw.amount),note:raw.note??"",merchant:raw.merchant,confidence:raw.confidence,categoryId:category?.id??null,detailId:category?.details.find((item:any)=>item.name===raw.detail)?.id??null}});setItems(mapped.length?mapped:[blankItem]);setExpandedIndex(0)}catch(caught:any){if(caught.response?.status===502||caught.response?.status===422)router.replace({pathname:"/manual",params:{note:transcript}});else setError(apiErrorMessage(caught,"Couldn't analyze that transcript."))}finally{setParsing(false)}}
useEffect(()=>{(async()=>{const {data:cats}=await api.get("/categories");setCategories(cats);await reanalyze(cats)})()},[]);
const canSaveAll=items.length>0&&items.every(item=>item.categoryId&&Number.isFinite(Number(item.amount))&&Number(item.amount)>0);
const total=items.reduce((sum,item)=>sum+(Number(item.amount)||0),0);
async function save(){if(!canSaveAll)return;setSaving(true);setError("");try{for(const item of items){const category=categories.find(c=>c.id===item.categoryId);await addExpense({amount:item.amount,currency,category_id:item.categoryId as string,category_name:category?.name,category_emoji:category?.emoji,detail_id:item.detailId,note:item.note,merchant:item.merchant,source:"voice",raw_confidence:item.confidence,expense_date:date})}router.dismissTo("/")}catch(caught:any){setError(apiErrorMessage(caught,"Couldn't save that transaction."))}finally{setSaving(false)}}
return <View style={[styles.screen,{backgroundColor:theme.colors.background}]}>
  <View style={[styles.stickyHeader,{backgroundColor:theme.colors.surface,borderBottomColor:theme.colors.outlineVariant}]}>
    <View style={styles.totalRow}>
      <Text variant="titleMedium">{t(language,"total")}</Text>
      <Text variant="headlineSmall">{total.toLocaleString()} {currency}</Text>
    </View>
    <View style={styles.actions}>
      <Button accessibilityRole="button" accessibilityLabel={t(language,"discard")} contentStyle={styles.touch} mode="outlined" onPress={()=>router.back()}>{t(language,"discard")}</Button>
      <Button accessibilityRole="button" accessibilityLabel={t(language,"save")} contentStyle={styles.touch} mode="contained" loading={saving} disabled={saving||!canSaveAll} onPress={save}>{t(language,"save")}</Button>
    </View>
  </View>
  <ScrollView contentContainerStyle={[styles.page]} keyboardShouldPersistTaps="handled">
    <View style={[styles.card,{backgroundColor:theme.colors.surface}]}>
      <Text variant="labelLarge">{t(language,"transcript")}</Text>
      <TextInput accessibilityLabel={t(language,"transcript")} value={transcript} onChangeText={setTranscript} multiline mode="flat" style={{backgroundColor:theme.colors.surface}}/>
      <View style={styles.transcriptActions}>
        <Button contentStyle={styles.touch} mode="outlined" onPress={()=>router.replace("/voice")}>{t(language,"recordAgain")}</Button>
        <Button contentStyle={styles.touch} mode="contained-tonal" loading={parsing} disabled={parsing} onPress={()=>reanalyze(categories)}>{t(language,"reanalyze")}</Button>
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Date: ${date}`} onPress={()=>setPickerOpen(true)} style={styles.dateRow}>
      <Text variant="labelLarge">📅 {date}</Text>
    </Pressable>
    <DatePickerModal visible={pickerOpen} value={date} onSelect={setDate} onClose={()=>setPickerOpen(false)} />
    {items.map((item,index)=>(
      <ExpenseRow
        key={index}
        item={item}
        expanded={expandedIndex===index}
        canDelete={items.length>1}
        categories={categories}
        categoriesLoading={parsing}
        saveDisabled={!canSaveAll}
        language={language}
        onToggle={()=>setExpandedIndex(current=>current===index?null:index)}
        onDelete={()=>removeItem(index)}
        onAmount={v=>updateItem(index,{amount:v})}
        onNote={v=>updateItem(index,{note:v})}
        onCategory={id=>updateItem(index,{categoryId:id,detailId:null})}
        onDetail={id=>updateItem(index,{detailId:id})}
      />
    ))}
    {error && <View style={[styles.errorBanner,{backgroundColor:theme.colors.errorContainer}]}><Text accessibilityLiveRegion="assertive" style={{color:theme.colors.onErrorContainer}}>{error}</Text></View>}
  </ScrollView>
</View>}
const styles=StyleSheet.create({screen:{flex:1},stickyHeader:{padding:20,gap:12,borderBottomWidth:StyleSheet.hairlineWidth},page:{padding:20,gap:16,flexGrow:1},dateRow:{alignSelf:"flex-start",paddingVertical:4},totalRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",paddingHorizontal:4},row:{borderRadius:16,overflow:"hidden"},rowHeader:{flexDirection:"row",alignItems:"center",padding:16,gap:8},rowLabel:{flex:1},rowBody:{paddingHorizontal:16,paddingBottom:16},card:{padding:24,borderRadius:20,gap:16},errorBanner:{padding:12,borderRadius:12},transcriptActions:{flexDirection:"row",gap:12},actions:{flexDirection:"row",justifyContent:"flex-end",gap:12},touch:{minHeight:48}});
