import { Tabs } from "expo-router";
import { Icon } from "react-native-paper";
import { useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";

export default function TabLayout(){const language=useSettingsStore(s=>s.language);return <Tabs screenOptions={{headerShown:false,tabBarStyle:{minHeight:64}}}><Tabs.Screen name="index" options={{title:t(language,"monthly"),tabBarIcon:({color,size})=><Icon source="calendar-month" color={color} size={size}/>}}/><Tabs.Screen name="history" options={{title:t(language,"history"),tabBarIcon:({color,size})=><Icon source="receipt-text" color={color} size={size}/>}}/><Tabs.Screen name="categories" options={{title:t(language,"categories"),tabBarIcon:({color,size})=><Icon source="shape" color={color} size={size}/>}}/><Tabs.Screen name="profile" options={{title:t(language,"profile"),tabBarIcon:({color,size})=><Icon source="account" color={color} size={size}/>}}/></Tabs>}
