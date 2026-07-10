import { Alert,ScrollView,StyleSheet } from "react-native";
import { Button,Card,ProgressBar,SegmentedButtons,Text,useTheme } from "react-native-paper";
import { router } from "expo-router";
import { api } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";
import { Language,ThemeMode,useSettingsStore } from "@/stores/settingsStore";
import { t } from "@/theme/strings";

export default function Profile(){
  const palette=useTheme();const user=useAuthStore(s=>s.user);const logout=useAuthStore(s=>s.logout);const refresh=useAuthStore(s=>s.refresh);const {language,theme,setLanguage,setTheme}=useSettingsStore();if(!user)return null;
  async function update(values:Record<string,string>){await api.patch("/me",values);await refresh()}
  const segHitSlop={top:6,bottom:6};
  function confirmDeletion(){Alert.alert("Delete account?","This permanently deletes your server-stored expenses, custom categories, and account.",[{text:"Cancel",style:"cancel"},{text:"Delete",style:"destructive",onPress:async()=>{await api.delete("/me");await logout();router.replace("/auth")}}])}
  return (
    <ScrollView contentContainerStyle={[styles.page,{backgroundColor:palette.colors.background}]}>
      <Text variant="headlineMedium">{t(language,"settings")}</Text>
      <Card style={styles.card}>
        <Card.Content style={styles.center}>
          <Text variant="headlineSmall">{user.email}</Text>
          <Text variant="titleLarge">{user.plan==="pro"?"Premium":"Free Plan"}</Text>
          <Button
            accessibilityRole="button"
            accessibilityLabel={t(language,"upgrade")}
            contentStyle={styles.touch}
            mode="contained"
            onPress={()=>router.push("/plan")}
          >
            {t(language,"upgrade")}
          </Button>
        </Card.Content>
      </Card>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">{t(language,"usage")}</Text>
          <Text>{t(language,"voiceUsed")}: {user.monthly_voice_count}/{user.plan==="pro"?"∞":15}</Text>
          <ProgressBar progress={user.plan==="pro"?0:Math.min(user.monthly_voice_count/15,1)}/>
        </Card.Content>
      </Card>
      <Text variant="labelLarge">{t(language,"language").toUpperCase()}</Text>
      <SegmentedButtons
        // @ts-expect-error accessibilityLabel is a valid View a11y prop at runtime but missing from Paper's SegmentedButtons types
        accessibilityLabel="Select Language"
        value={language}
        onValueChange={value=>{setLanguage(value as Language);update({language:value})}}
        buttons={[
          {value:"en",label:"EN",accessibilityLabel:"English"},
          {value:"ur",label:"اردو",accessibilityLabel:"Urdu"},
          {value:"hi",label:"हिं",accessibilityLabel:"Hindi"},
          {value:"ar",label:"عر",accessibilityLabel:"Arabic"}
        ].map(b=>({...b,hitSlop:segHitSlop}))}
      />
      <Text variant="labelLarge">{t(language,"theme").toUpperCase()}</Text>
      <SegmentedButtons
        // @ts-expect-error accessibilityLabel is a valid View a11y prop at runtime but missing from Paper's SegmentedButtons types
        accessibilityLabel="Select Theme"
        value={theme}
        onValueChange={value=>{setTheme(value as ThemeMode);update({theme:value})}}
        buttons={[
          {value:"light",label:"Light",accessibilityLabel:"Light Theme"},
          {value:"dark",label:"Dark",accessibilityLabel:"Dark Theme"},
          {value:"system",label:"System",accessibilityLabel:"System Theme"}
        ].map(b=>({...b,hitSlop:segHitSlop}))}
      />
      <Text variant="labelLarge">{t(language,"currency").toUpperCase()}</Text>
      <SegmentedButtons
        // @ts-expect-error accessibilityLabel is a valid View a11y prop at runtime but missing from Paper's SegmentedButtons types
        accessibilityLabel="Select Currency"
        value={user.currency}
        onValueChange={value=>update({currency:value})}
        buttons={[
          {value:"PKR",label:"PKR",accessibilityLabel:"Pakistani Rupee"},
          {value:"USD",label:"USD",accessibilityLabel:"US Dollar"},
          {value:"INR",label:"INR",accessibilityLabel:"Indian Rupee"}
        ].map(b=>({...b,hitSlop:segHitSlop}))}
      />
      <Button
        accessibilityRole="button"
        accessibilityLabel="Delete account"
        contentStyle={styles.touch}
        textColor={palette.colors.error}
        onPress={confirmDeletion}
      >
        Delete account
      </Button>
      <Button
        accessibilityRole="button"
        accessibilityLabel={t(language,"logout")}
        contentStyle={styles.touch}
        textColor={palette.colors.error}
        icon="logout"
        onPress={async()=>{await logout();router.replace("/auth")}}
      >
        {t(language,"logout")}
      </Button>
    </ScrollView>
  );
}
const styles=StyleSheet.create({page:{padding:20,paddingBottom:100,gap:16},card:{borderRadius:20},center:{alignItems:"center",gap:12},touch:{minHeight:48}});
