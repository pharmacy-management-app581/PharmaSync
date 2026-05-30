import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { getPharmacyById, addToFavorites, removeFromFavorites , getFavorites, isPharmacyOpen } from "../services/pharmacyService";
import {
ActivityIndicator,
Platform,
SafeAreaView,
ScrollView,
StyleSheet,
Text,
TouchableOpacity,
View,
Alert,
Linking, 
} from "react-native";

const COLORS = {
PRIMARY_GREEN: "#27AE60",
ACCENT_MINT: "#E8F5E9",
WHITE: "#FFFFFF",
TEXT_MAIN: "#1C1C1E",
TEXT_SUB: "#8E8E93",
BG_SOFT: "#F8F9FB",
HEART_RED: "#FF3B30",
CLOSED_RED: "#EB5757",
ICON_BG_DARKER: "#F0F2F5",
};

export default function PharmacyDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const pharmacyId = Array.isArray(id) ? id[0] : id;
  const [pharmacy, setPharmacy] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const setup = async () => {
      const result = await getPharmacyById(pharmacyId);
      if (result.success) setPharmacy(result.data);

      const userId = auth.currentUser?.uid;
      const favResult = await getFavorites(userId);
      if (favResult.success) 
        setIsFavorite(favResult.data.includes(pharmacyId));

      setLoading(false);
    };
    setup();
  }, [pharmacyId]);
  
  const toggleFavorite = async () => {
  const userId = auth.currentUser?.uid;
  if (isFavorite) {
    const res = await removeFromFavorites(userId, pharmacyId);
    if (res.success) {
      setIsFavorite(false);
      Alert.alert("Removed", "Removed from favorites 💔");
    }
    } else {
    const res = await addToFavorites(userId, pharmacyId);
    if (res.success) {
      setIsFavorite(true);
      Alert.alert("Success", "Added to favorites ❤️", [
        {
          text: "OK",
          onPress: () => router.push("/MyFavoritesScreen"),
        },
      ]);
    }
  }
};

  if (loading) return <ActivityIndicator size="large" color="#27AE60" style={{ marginTop: 100 }} />;
  if (!pharmacy) return <Text style={{ textAlign: "center", marginTop: 100 }}>Pharmacy not found</Text>;

  const isOpen = isPharmacyOpen(pharmacy);
  const hours = pharmacy?.openingHours;
  const today = hours?.[new Date().getDay()];

return (
<SafeAreaView style={styles.container}>
<View style={styles.header}>
<TouchableOpacity
style={styles.backButton}
onPress={() => {
if (router.canGoBack()) {
router.back();
} else {
router.replace("/PharmacyListScreen");
}
}}
>
<Text style={styles.backArrow}>←</Text>
</TouchableOpacity>

<View style={styles.centerHeaderGroup}>
<Text style={{ fontSize: 20, marginRight: 8 }}></Text>
<Text style={styles.headerTitle}>Pharmacy Details</Text>
</View>

<View style={{ width: 40 }} />
</View>

<ScrollView
showsVerticalScrollIndicator={false}
contentContainerStyle={styles.scrollContent}
>
<View style={styles.mainCard}>
<View style={styles.mainIconCircle}>
<Text style={{ fontSize: 45 }}>🏥</Text>
</View>
<Text style={styles.pharmacyName}>{pharmacy.name}</Text>
<View style={styles.locationBadge}>
<Text style={styles.locationText}>
  📍 {pharmacy.address}
</Text>
</View>
<Text style={styles.infoValue}>
  {pharmacy.phone}
</Text>
</View>

<Text style={styles.sectionLabel}>Quick Contact</Text>
<TouchableOpacity
style={styles.clickableCard}
activeOpacity={0.7}
onPress={() => Linking.openURL('tel:+213000000000')} 
>
<View style={[styles.iconBox, { backgroundColor: "#E8F5E9" }]}>
<Text style={{ fontSize: 22, color: COLORS.PRIMARY_GREEN }}>
📞
</Text>
</View>

<View style={{ flex: 1, marginLeft: 15 }}>
<Text style={styles.infoLabel}>Phone Number</Text>
<Text style={styles.infoValue}>+213 (0) 000 00 00 00</Text>
</View>
<Text style={styles.arrowText}>→</Text>
</TouchableOpacity>

<Text style={styles.sectionLabel}>Operations</Text>
<View style={styles.detailCard}>
<View style={styles.rowItem}>
<View style={styles.smallIconCircle}>
<Text style={styles.emojiIcon}>🕒</Text>
</View>
<View style={{ flex: 1 }}>
<Text style={styles.infoLabel}>Opening Hours</Text>
<View
style={{
flexDirection: "row",
alignItems: "center",
justifyContent: "space-between",
}}
>
<Text style={styles.infoValue}>
  {today?.open} - {today?.close}
</Text><View style={styles.statusBadge}>
<Text style={styles.statusText}>
  {isOpen ? "Open" : "Closed"}
</Text>
</View>
</View>
</View>
</View>

<View style={styles.divider} />

<TouchableOpacity
style={styles.directionBtn}
onPress={() => router.push("/ViewMapScreen")}
>
<Text style={{ fontSize: 16, marginRight: 8 }}>🗺️</Text>
<Text style={styles.directionBtnText}>Get Direction</Text>
</TouchableOpacity>

<View style={styles.divider} />

<View style={styles.rowItem}>
<View style={styles.smallIconCircle}>
<Text style={styles.emojiIcon}>💊</Text>
</View>
<View>
<Text style={styles.infoLabel}>Available Services</Text>
<Text style={styles.infoValue}>Blood Pressure, Glucose Test</Text>
</View>
</View>
</View>

<TouchableOpacity style={styles.primaryBtn} onPress={toggleFavorite}>
  <Text style={styles.primaryBtnText}>
    Add to Favorites
  </Text>
  <Text style={{ fontSize: 18 }}>
     ❤️
  </Text>
</TouchableOpacity>
</ScrollView>
</SafeAreaView>
);
}

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: COLORS.BG_SOFT },
header: {
flexDirection: "row",
alignItems: "center",
justifyContent: "space-between",
paddingHorizontal: 20,
paddingVertical: 15,
backgroundColor: COLORS.WHITE,
...Platform.select({
ios: { paddingTop: 50 },
android: { paddingTop: 40 },
}),
},
centerHeaderGroup: {
flexDirection: "row",
alignItems: "center",
justifyContent: "center",
flex: 1,
},
headerTitle: { fontSize: 18, fontWeight: "700", color: COLORS.TEXT_MAIN },
backButton: { width: 40, height: 40, justifyContent: "center" },
backArrow: { fontSize: 30, color: COLORS.TEXT_MAIN, fontWeight: "400" },

scrollContent: { padding: 20 },

mainCard: {
backgroundColor: COLORS.WHITE,
borderRadius: 25,
padding: 25,
alignItems: "center",
marginBottom: 20,
elevation: 3,
shadowColor: "#000",
shadowOpacity: 0.05,
shadowRadius: 10,
},
mainIconCircle: {
width: 80,
height: 80,
borderRadius: 40,
backgroundColor: COLORS.ICON_BG_DARKER,
alignItems: "center",
justifyContent: "center",
marginBottom: 15,
},
pharmacyName: { fontSize: 24, fontWeight: "800", color: COLORS.TEXT_MAIN },
locationBadge: { marginTop: 5 },
locationText: { fontSize: 14, color: COLORS.TEXT_SUB },

statusBadge: {
backgroundColor: "#FDEDEC",
paddingHorizontal: 10,
paddingVertical: 4,
borderRadius: 10,
borderWidth: 1,
borderColor: COLORS.CLOSED_RED,
},
statusText: { color: COLORS.CLOSED_RED, fontWeight: "700", fontSize: 11 },

directionBtn: {
flexDirection: "row",
backgroundColor: COLORS.ICON_BG_DARKER,
padding: 12,
borderRadius: 15,
alignItems: "center",
justifyContent: "center",
marginVertical: 10,
borderWidth: 1,
borderColor: "#E0E0E0",
},
directionBtnText: {
color: COLORS.TEXT_MAIN,
fontWeight: "700",
fontSize: 14,
},

sectionLabel: {
fontSize: 13,
fontWeight: "700",
color: COLORS.TEXT_SUB,
marginBottom: 10,
marginLeft: 5,
},

clickableCard: {
flexDirection: "row",
alignItems: "center",
backgroundColor: COLORS.WHITE,
borderRadius: 20,
padding: 15,
marginBottom: 20,
elevation: 1,
},
iconBox: {
width: 50,
height: 50,
borderRadius: 15,
alignItems: "center",
justifyContent: "center",
},
infoLabel: { fontSize: 12, color: COLORS.TEXT_SUB, marginBottom: 2 },
infoValue: { fontSize: 15, fontWeight: "600", color: COLORS.TEXT_MAIN },
arrowText: { fontSize: 20, color: COLORS.PRIMARY_GREEN, fontWeight: "bold" },

detailCard: {
backgroundColor: COLORS.WHITE,
borderRadius: 20,
padding: 20,
marginBottom: 30,
elevation: 1,
},
rowItem: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
smallIconCircle: {
width: 40,
height: 40,
borderRadius: 20,
backgroundColor: COLORS.ICON_BG_DARKER,
alignItems: "center",
justifyContent: "center",
marginRight: 15,
},
emojiIcon: { fontSize: 20 },
divider: { height: 1, backgroundColor: COLORS.BG_SOFT, marginVertical: 5 },

primaryBtn: {
backgroundColor: COLORS.PRIMARY_GREEN,
flexDirection: "row",
alignItems: "center",
justifyContent: "center",
paddingVertical: 16,
borderRadius: 20,
elevation: 4,
},
primaryBtnText: {
color: COLORS.WHITE,
fontSize: 16,
fontWeight: "700",
marginRight: 10,
},
});