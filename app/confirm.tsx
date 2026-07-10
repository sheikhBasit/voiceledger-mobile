import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ExpenseForm } from "@/components/ExpenseForm";
import { api } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { Category } from "@/types/domain";

export default function ConfirmScreen(){const {transcript}=useLocalSearchParams<{transcript:string}>();const user=useAuthStore(s=>s.user);const language=useSettingsStore(s=>s.language);const addExpense=useExpenseStore(s=>s.addExpense);const [categories,setCategories]=useState<Category[]>([]);const [amount,setAmount]=useState("");const [currency,setCurrency]=useState(user?.currency??"PKR");const [note,setNote]=useState("");const [merchant,setMerchant]=useState<string|null>(null);const [confidence,setConfidence]=useState<number|null>(null);const [categoryId,setCategoryId]=useState<string|null>(null);const [detailId,setDetailId]=useState<string|null>(null);
useEffect(()=>{(async()=>{const {data:cats}=await api.get("/categories");setCategories(cats);try{const {data}=await api.post("/expenses/parse",{transcript,language});setAmount(String(data.amount));setCurrency(data.currency);setNote(data.note??"");setMerchant(data.merchant);setConfidence(data.confidence);const category=cats.find((item:Category)=>item.name===data.category);setCategoryId(category?.id??null);setDetailId(category?.details.find((item:any)=>item.name===data.detail)?.id??null)}catch(error:any){if(error.response?.status===502||error.response?.status===422)router.replace({pathname:"/manual",params:{note:transcript}});else throw error}})()},[transcript,language]);
async function save(){if(!categoryId)return;const category=categories.find(item=>item.id===categoryId);await addExpense({amount,currency,category_id:categoryId,category_name:category?.name,category_emoji:category?.emoji,detail_id:detailId,note,merchant,source:"voice",raw_confidence:confidence,expense_date:new Date().toISOString().slice(0,10)});router.replace("/")}
return <ExpenseForm amount={amount} note={note} categoryId={categoryId} detailId={detailId} categories={categories} onAmount={setAmount} onNote={setNote} onCategory={id=>{setCategoryId(id);setDetailId(null)}} onDetail={setDetailId} onSave={save} onDiscard={()=>router.back()}/>} 
