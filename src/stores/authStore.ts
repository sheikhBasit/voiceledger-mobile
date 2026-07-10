import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { api, setAccessToken, setDeviceId } from "@/api/client";
import { useSettingsStore } from "@/stores/settingsStore";

export type User={id:string;email:string;plan:"free"|"pro";language:"en"|"ur"|"hi"|"ar";currency:string;theme:"light"|"dark"|"system";monthly_voice_count:number};
type AuthState={user:User|null;ready:boolean;hydrate():Promise<void>;login(email:string,password:string,register?:boolean):Promise<void>;logout():Promise<void>;refresh():Promise<void>};
function applyPreferences(user:User){useSettingsStore.getState().setLanguage(user.language);useSettingsStore.getState().setTheme(user.theme)}
async function ensureDeviceId(){let id=await SecureStore.getItemAsync("device_id");if(!id){id=`device-${Date.now()}-${Math.random().toString(36).slice(2)}`;await SecureStore.setItemAsync("device_id",id)}setDeviceId(id)}
export const useAuthStore=create<AuthState>(set=>({user:null,ready:false,async hydrate(){await ensureDeviceId();const token=await SecureStore.getItemAsync("access_token");setAccessToken(token);if(token){try{const {data}=await api.get("/me");applyPreferences(data);set({user:data})}catch{await SecureStore.deleteItemAsync("access_token");setAccessToken(null)}}set({ready:true})},async login(email,password,register=false){const {data}=await api.post(register?"/auth/register":"/auth/login",{email,password});await SecureStore.setItemAsync("access_token",data.access_token);setAccessToken(data.access_token);applyPreferences(data.user);set({user:data.user,ready:true})},async logout(){await SecureStore.deleteItemAsync("access_token");setAccessToken(null);set({user:null})},async refresh(){const {data}=await api.get("/me");applyPreferences(data);set({user:data})}}));
