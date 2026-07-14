import { useEffect,useState } from "react";
import { Platform,ScrollView,StyleSheet,View } from "react-native";
import { Button,Card,Snackbar,Text,useTheme } from "react-native-paper";
import { router } from "expo-router";
import * as IAP from "react-native-iap";
import { api, apiErrorMessage } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";

const SKUS=["voiceledger_pro_monthly","voiceledger_pro_annual"];
const TIERS=[
  {name:"Free",features:["15 voice logs / month","20-second recordings","Unlimited manual entry","8 built-in categories"]},
  {name:"Premium",features:["Unlimited voice logging","90-second recordings","Unlimited manual entry","Unlimited custom categories & details"]},
];
export default function Plan(){
  const theme=useTheme();const [products,setProducts]=useState<IAP.Subscription[]>([]);const [error,setError]=useState("");const [buyingId,setBuyingId]=useState<string|null>(null);const [restoring,setRestoring]=useState(false);const refresh=useAuthStore(s=>s.refresh);
  async function verify(purchase:IAP.Purchase){const token=purchase.purchaseToken;if(!token)return;await api.post("/billing/verify-purchase",{purchase_token:token,product_id:purchase.productId});await IAP.finishTransaction({purchase,isConsumable:false});await refresh()}
  useEffect(()=>{let purchaseSub:any,errorSub:any;(async()=>{if(Platform.OS!=="android")return;await IAP.initConnection();setProducts(await IAP.getSubscriptions({skus:SKUS}));purchaseSub=IAP.purchaseUpdatedListener(async purchase=>{try{await verify(purchase);router.back()}catch(caught:any){setError(apiErrorMessage(caught,"Purchase verification failed."))}});errorSub=IAP.purchaseErrorListener(event=>setError(event.message))})();return()=>{purchaseSub?.remove();errorSub?.remove();IAP.endConnection()}},[]);
  async function buy(product:IAP.Subscription){setBuyingId(product.productId);try{if("subscriptionOfferDetails" in product){const offer=product.subscriptionOfferDetails[0];if(!offer)throw new Error("No Google Play base plan is available.");await IAP.requestSubscription({sku:product.productId,subscriptionOffers:[{sku:product.productId,offerToken:offer.offerToken}]})}else await IAP.requestSubscription({sku:product.productId})}catch(caught:any){setError(caught.message)}finally{setBuyingId(null)}}
  async function restore(){setRestoring(true);try{const purchases=await IAP.getAvailablePurchases();const subscription=purchases.find(item=>SKUS.includes(item.productId));if(!subscription)throw new Error("No active VoiceLedger purchase was found.");await verify(subscription);router.back()}catch(caught:any){setError(apiErrorMessage(caught,caught.message))}finally{setRestoring(false)}}
  return <ScrollView contentContainerStyle={[styles.page,{backgroundColor:theme.colors.background}]}><Text variant="headlineLarge">Achieve Financial Clarity</Text><Text variant="bodyLarge">No limits—just seamless focus on your financial journey.</Text>
    <View style={styles.tiers}>{TIERS.map(tier=>{const premium=tier.name==="Premium";return <Card key={tier.name} style={[styles.card,styles.tierCard,premium&&{backgroundColor:theme.colors.primaryContainer}]}><Card.Content>
      <Text variant="titleLarge" style={premium&&{color:theme.colors.onPrimaryContainer}}>{tier.name}</Text>
      {tier.features.map(feature=><Text key={feature} variant="bodyMedium" style={[styles.tierFeature,premium&&{color:theme.colors.onPrimaryContainer}]}>✓ {feature}</Text>)}
    </Card.Content></Card>})}</View>
    {products.map(product=><Button key={product.productId} accessibilityRole="button" accessibilityLabel={`Subscribe: ${product.title}`} mode="contained" contentStyle={styles.buy} loading={buyingId===product.productId} disabled={!!buyingId||restoring} onPress={()=>buy(product)}>{product.title}</Button>)}{!products.length&&<Text>Google Play products are available in an Android development or release build.</Text>}<Button accessibilityRole="button" accessibilityLabel="Restore purchase" contentStyle={styles.touch} loading={restoring} disabled={!!buyingId||restoring} onPress={restore}>Restore purchase</Button><Button accessibilityRole="button" accessibilityLabel="Maybe later" contentStyle={styles.touch} onPress={()=>router.back()}>Maybe later</Button><Snackbar visible={!!error} onDismiss={()=>setError("")}>{error}</Snackbar></ScrollView>
}
const styles=StyleSheet.create({page:{flexGrow:1,justifyContent:"center",padding:24,gap:20},tiers:{flexDirection:"row",gap:12},card:{borderRadius:20},tierCard:{flex:1},tierFeature:{marginTop:6},buy:{minHeight:56},touch:{minHeight:48}});
