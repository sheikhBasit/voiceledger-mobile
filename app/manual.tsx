import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ExpenseForm } from "@/components/ExpenseForm";
import { api } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { Category } from "@/types/domain";

export default function ManualScreen(){const {note:initialNote}=useLocalSearchParams<{note?:string}>();const user=useAuthStore(s=>s.user);const addExpense=useExpenseStore(s=>s.addExpense);const [categories,setCategories]=useState<Category[]>([]);const [amount,setAmount]=useState("");const [note,setNote]=useState(initialNote??"");const [categoryId,setCategoryId]=useState<string|null>(null);const [detailId,setDetailId]=useState<string|null>(null);useEffect(()=>{api.get("/categories").then(({data})=>{setCategories(data);setCategoryId(data.find((item:Category)=>item.name==="Other")?.id??data[0]?.id??null)})},[]);async function save(){if(!categoryId)return;const category=categories.find(item=>item.id===categoryId);await addExpense({amount,currency:user?.currency??"PKR",category_id:categoryId,category_name:category?.name,category_emoji:category?.emoji,detail_id:detailId,note,merchant:null,source:"manual",raw_confidence:null,expense_date:new Date().toISOString().slice(0,10)});router.replace("/")}return <ExpenseForm amount={amount} note={note} categoryId={categoryId} detailId={detailId} categories={categories} onAmount={setAmount} onNote={setNote} onCategory={id=>{setCategoryId(id);setDetailId(null)}} onDetail={setDetailId} onSave={save} onDiscard={()=>router.back()}/>}
