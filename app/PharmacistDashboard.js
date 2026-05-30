import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useRouter } from "expo-router";
import { getDashboardStats } from "../services/dashboardService";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getAuth } from "firebase/auth";
import { useEffect, useState } from "react";
import { listenToRequestCount } from "../services/requestService";

export default function PharmacistDashboard() {
  const navigation = useRouter();
  const auth = getAuth();
  const pharmacyId = auth.currentUser?.uid;
  const [requestCount, setRequestCount] = useState(0);

useEffect(() => {
  const userId = auth.currentUser?.uid;
  const unsubscribe = listenToRequestCount(
    (count) => setRequestCount(count),
    "pharmacist",
    userId
  );
  return () => unsubscribe();
}, []);
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes, Logout",
        onPress: () => navigation.replace("/LoginScreen"),
        style: "destructive",
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollWrapper}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.centerHeader}>
          <Image
            source={require("../assets/images/logo.jpg")}
            style={styles.appLogo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Dashboard 📊</Text>
        </View>
          <TouchableOpacity
            style={styles.notificationBtn}
            onPress={() => router.push("/IncomingRequestsScreen")}
          >
            <Text style={{ fontSize: 26 }}>🔔</Text>
            {requestCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{requestCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <MaterialCommunityIcons name="pill" size={32} color="#4CAF50" />
            <Text style={styles.statNumber}>150</Text>
            <Text style={styles.statLabel}>Total Meds</Text>
          </View>
          <View style={styles.statBox}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={32}
              color="#F44336"
            />
            <Text style={[styles.statNumber, { color: "#F44336" }]}>12</Text>
            <Text style={styles.statLabel}>Low Stock</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <MaterialCommunityIcons
              name="cash-register"
              size={32}
              color="#2196F3"
            />
            <Text style={styles.statNumber}>15</Text>
            <Text style={styles.statLabel}>Sales Today</Text>
          </View>
          <View style={styles.statBox}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={32}
              color="#FF9800"
            />
            <Text style={[styles.statNumber, { color: "#FF9800" }]}>5</Text>
            <Text style={styles.statLabel}>Expiring Soon</Text>
          </View>
        </View>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#2196F3" }]} onPress={() => router.push(`/InventoryScreen?pharmacyId=${pharmacyId}`)}
        >
          <MaterialCommunityIcons
            name="clipboard-list"
            size={24}
            color="#fff"
          />
          <Text style={styles.actionText}>View Inventory</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#FF9800" }]} onPress={() => router.push('/RecordSaleScreen')}
        >
          <MaterialCommunityIcons name="cart-plus" size={24} color="#fff" />
          <Text style={styles.actionText}>Make New Sale</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#777" }]}
          onPress={handleLogout}
        >
          <MaterialCommunityIcons name="logout" size={24} color="#fff" />
          <Text style={styles.actionText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { 
  flex: 1,
  backgroundColor: "#F8F9FA", 
  paddingTop: 40 
  },
  scrollWrapper: { 
  paddingHorizontal: 20, 
  paddingBottom: 40 
  },
  header: {
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  marginBottom: 25,
},
  centerHeader: {
  alignItems: "center",
},
  appLogo: { 
  width: 90,
  height: 90, 
  marginBottom: 10 
  },
  title: { 
  fontSize: 30, 
  fontWeight: "bold", 
  color: "#333"
  },
  subtitleContainer: { 
  flexDirection: "row",
  marginTop: 2
  },
  subtitle: {
  fontSize: 18, 
  color: "#666" 
  },
  greenText: { 
  color: "#4CAF50", 
  fontWeight: "bold" 
  },
  statsRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 15,
  },
  statBox: {
  backgroundColor: "#fff",
  width: "48%",
  paddingVertical: 25,
  borderRadius: 20,
  alignItems: "center",
  elevation: 4,
  shadowColor: "#000",
  shadowOpacity: 0.1,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 5 },
  },
  statNumber: {
  fontSize: 24,
  fontWeight: "bold",
  color: "#4CAF50",
  marginTop: 8,
  },
  statLabel: { 
  fontSize: 14, 
  color: "#888", 
  marginTop: 4 
  },
  sectionTitle: {
  fontSize: 22,
  fontWeight: "bold",
  color: "#333",
  marginTop: 20,
  marginBottom: 15,
  },
  actionBtn: {
  backgroundColor: "#4CAF50",
  flexDirection: "row",
  padding: 18,
  borderRadius: 15,
  alignItems: "center",
  justifyContent: "center",
  marginBottom: 12,
  elevation: 2,
  },
  logoutBtn: {
  marginTop: 20,
  marginBottom: 20,
  },
  actionText: {
  color: "#fff",
  fontSize: 17,
  fontWeight: "bold",
  marginLeft: 10,
  },
  notificationBtn: {
  position: "absolute",
  right: 0,
  top: -10,
  width: 45,
  height: 45,
  justifyContent: "center",
  alignItems: "center",
  },
  badge: {
  position: "absolute",
  top: 8,
  right: 5,
  backgroundColor: "#FFD700",
  borderRadius: 10,
  minWidth: 18,
  height: 18,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: 4,
  borderWidth: 1.5,
  borderColor: "#F8F9FA",
  },
  badgeText: { 
  color: "#fff", 
  fontSize: 10, 
  fontWeight: "bold" 
  },
});