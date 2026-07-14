import { create } from "zustand";
import { getLocales } from "expo-localization";

export type Language="en"|"ur"|"hi"|"ar"; export type ThemeMode="light"|"dark"|"system"; export type SttLanguage=Language|"auto";
type State={language:Language;theme:ThemeMode;sttLanguage:SttLanguage;setLanguage(v:Language):void;setTheme(v:ThemeMode):void;setSttLanguage(v:SttLanguage):void};
const detected=getLocales()[0]?.languageCode; const initial:Language=detected==="ur"||detected==="hi"||detected==="ar"?detected:"en";
export const useSettingsStore=create<State>(set=>({language:initial,theme:"system",sttLanguage:"auto",setLanguage:language=>set({language}),setTheme:theme=>set({theme}),setSttLanguage:sttLanguage=>set({sttLanguage})}));
