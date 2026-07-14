import { useEffect } from "react";
import { Text as NativeText, useColorScheme } from "react-native";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { NunitoSans_400Regular, NunitoSans_600SemiBold, NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans";
import { MaterialSymbols_400Regular } from "@expo-google-fonts/material-symbols";
import { configureFonts, MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";
import { DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationDefaultTheme, ThemeProvider as NavigationThemeProvider } from "@react-navigation/native";
import { useAuthStore } from "@/stores/authStore";
import { initializeExpenseSync } from "@/stores/expenseStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { colors, darkColors } from "@/theme/tokens";

const iconNames:Record<string,string>={"calendar-month":"calendar_month","receipt-text":"receipt_long",shape:"grid_view",account:"person",microphone:"mic",stop:"stop",plus:"add",logout:"logout","chevron-left":"chevron_left","chevron-right":"chevron_right",stars:"stars"};
const fonts=configureFonts({config:{fontFamily:"NunitoSans_400Regular"}});
export default function RootLayout(){const [loaded]=useFonts({NunitoSans_400Regular,NunitoSans_600SemiBold,NunitoSans_700Bold,Inter_500Medium,Inter_600SemiBold,MaterialSymbols_400Regular});const hydrate=useAuthStore(s=>s.hydrate);const mode=useSettingsStore(s=>s.theme);const system=useColorScheme();useEffect(()=>{hydrate();return initializeExpenseSync()},[]);if(!loaded)return null;const dark=mode==="dark"||(mode==="system"&&system==="dark");const base=dark?MD3DarkTheme:MD3LightTheme;const palette=dark?darkColors:colors;const theme={...base,fonts,colors:{...base.colors,primary:palette.primary,primaryContainer:palette.primaryContainer,onPrimary:palette.onPrimary,onPrimaryContainer:palette.onPrimaryContainer,background:palette.background,surface:palette.surface,onSurface:palette.onSurface,onSurfaceVariant:palette.onSurfaceVariant,outlineVariant:palette.outlineVariant,error:palette.error}};return <PaperProvider theme={theme} settings={{icon:({name,color,size})=><NativeText style={{fontFamily:"MaterialSymbols_400Regular",fontSize:size,color}}>{iconNames[String(name)]??String(name)}</NativeText>}}><NavigationThemeProvider value={dark?NavigationDarkTheme:NavigationDefaultTheme}><Stack screenOptions={{headerShown:false}}><Stack.Screen name="voice" options={{presentation:"modal",animation:"slide_from_bottom"}}/></Stack></NavigationThemeProvider></PaperProvider>}
