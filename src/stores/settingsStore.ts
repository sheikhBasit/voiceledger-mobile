import { create } from "zustand";
import { getLocales } from "expo-localization";

export type Language="en"|"ur"|"hi"|"ar"; export type ThemeMode="light"|"dark"|"system";
type State={language:Language;theme:ThemeMode;setLanguage(v:Language):void;setTheme(v:ThemeMode):void};
const detected=getLocales()[0]?.languageCode; const initial:Language=detected==="ur"||detected==="hi"||detected==="ar"?detected:"en";
export const useSettingsStore=create<State>(set=>({language:initial,theme:"system",setLanguage:language=>set({language}),setTheme:theme=>set({theme})}));
