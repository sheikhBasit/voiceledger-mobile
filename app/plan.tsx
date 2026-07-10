import { useEffect,useState } from "react";
import { Platform,ScrollView,StyleSheet } from "react-native";
import { Button,Card,Snackbar,Text,useTheme } from "react-native-paper";
import { router } from "expo-router";
import * as IAP from "react-native-iap";
import { api } from "@/api/client";
import { useAuthStore } from "@/stores/authStore";

const SKUS=["voiceledger_pro_monthly","voiceledger_pro_annual"];
export default function Plan(){
  const theme=useTheme();const [products,setProducts]=useState<IAP.Subscription[]>([]);const [error,setError]=useState("");const refresh=useAuthStore(s=>s.refresh);
  async function verify(purchase:IAP.Purchase){const token=purchase.purchaseToken;if(!token)return;await api.post("/billing/verify-purchase",{purchase_token:token,product_id:purchase.productId});await IAP.finishTransaction({purchase,isConsumable:false});await refresh()}
  useEffect(()=>{let purchaseSub:any,errorSub:any;(async()=>{if(Platform.OS!=="android")return;await IAP.initConnection();setProducts(await IAP.getSubscriptions({skus:SKUS}));purchaseSub=IAP.purchaseUpdatedListener(async purchase=>{try{await verify(purchase);router.back()}catch(caught:any){setError(caught.response?.data?.detail??"Purchase verification failed.")}});errorSub=IAP.purchaseErrorListener(event=>setError(event.message))})();return()=>{purchaseSub?.remove();errorSub?.remove();IAP.endConnection()}},[]);
  async function buy(product:IAP.Subscription){try{if("subscriptionOfferDetails" in product){const offer=product.subscriptionOfferDetails[0];if(!offer)throw new Error("No Google Play base plan is available.");await IAP.requestSubscription({sku:product.productId,subscriptionOffers:[{sku:product.productId,offerToken:offer.offerToken}]})}else await IAP.requestSubscription({sku:product.productId})}catch(caught:any){setError(caught.message)}}
  async function restore(){try{const purchases=await IAP.getAvailablePurchases();const subscription=purchases.find(item=>SKUS.includes(item.productId));if(!subscription)throw new Error("No active VoiceLedger purchase was found.");await verify(subscription);router.back()}catch(caught:any){setError(caught.response?.data?.detail??caught.message)}}
  return <ScrollView contentContainerStyle={[styles.page,{backgroundColor:theme.colors.background}]}><Text variant="headlineLarge">Achieve Financial Clarity</Text><Text variant="bodyLarge">No limits—just seamless focus on your financial journey.</Text>{["Unlimited voice logging","90-second recordings","Unlimited custom categories and details"].map(feature=><Card key={feature} style={styles.card}><Card.Title title={feature} left={()=> <Text variant="headlineMedium">✓</Text>}/></Card>)}{products.map(product=><Button key={product.productId} accessibilityRole="button" accessibilityLabel={`Subscribe: ${product.title}`} mode="contained" contentStyle={styles.buy} onPress={()=>buy(product)}>{product.title}</Button>)}{!products.length&&<Text>Google Play products are available in an Android development or release build.</Text>}<Button accessibilityRole="button" accessibilityLabel="Restore purchase" contentStyle={styles.touch} onPress={restore}>Restore purchase</Button><Button accessibilityRole="button" accessibilityLabel="Maybe later" contentStyle={styles.touch} onPress={()=>router.back()}>Maybe later</Button><Snackbar visible={!!error} onDismiss={()=>setError("")}>{error}</Snackbar></ScrollView>
}
const styles=StyleSheet.create({page:{flexGrow:1,justifyContent:"center",padding:24,gap:20},card:{borderRadius:20},buy:{minHeight:56},touch:{minHeight:48}});
