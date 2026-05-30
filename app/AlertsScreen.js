import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth, db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import { listenToAlerts, dismissAlert, checkExpiryDates } from "../services/alertService";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const COLORS = {
  PRIMARY_GREEN: "#27AE60",
  ACCENT_RED: "#FF3B30",
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_MAIN: "#1C1C1E",
  TEXT_SUB: "#8E8E93",
};
export default function AlertsScreen() {
  const router = useRouter();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let unsubscribe;
    const setup = async () => {
      const userId = auth.currentUser?.uid;
      const userDoc = await getDoc(doc(db, "users", userId));
      const pharmacyId = userDoc.data()?.pharmacyId;
      await checkExpiryDates(pharmacyId);
      unsubscribe = listenToAlerts(pharmacyId, (data) => {
        setAlerts(data);
        setLoading(false);
      });
    };
    setup();
    return () => unsubscribe && unsubscribe();
  }, []);

  const handleDismiss = async (alertId) => {
    await dismissAlert(alertId);
  };
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.navRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={26} color={COLORS.TEXT_MAIN} />
        </TouchableOpacity>
        <View style={styles.titleRow}>
          <Text style={styles.headerTitle}>Alerts</Text>
          <View style={styles.bellBadge}>
            <Ionicons name="notifications" size={22} color={COLORS.PRIMARY_GREEN} />
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{alerts.length}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#E8F5E9" }]}>
          <MaterialCommunityIcons name="check-decagram" size={24} color={COLORS.PRIMARY_GREEN} />
          <Text style={[styles.statLabel, { color: COLORS.PRIMARY_GREEN }]}>
            {alerts.length === 0 ? "System OK" : "Check Alerts"}
          </Text>
        </View>
      </View>
    </View>
  );
  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.PRIMARY_GREEN} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 20 }}
          renderItem={({ item }) => (
            <View style={[styles.card, {
              borderLeftColor: item.severity === "high" ? "#FF3B30" : item.severity === "medium" ? "#FF9500" : "#FFCC00",
              borderLeftWidth: 4
            }]}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                <MaterialCommunityIcons
                  name={item.severity === "high" ? "alert-circle" : "alert"}
                  size={24}
                  color={item.severity === "high" ? "#FF3B30" : "#FF9500"}
                />
                <Text style={styles.cardTitle}>
                  {item.type === "stock" ? "Low Stock" : "Expiring Soon"}
                </Text>
                <TouchableOpacity onPress={() => handleDismiss(item.id)}>
                  <Ionicons name="close-circle" size={22} color={COLORS.TEXT_SUB} />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardMessage}>{item.message}</Text>
            </View>
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyContent}>
              <View style={styles.emptyIllustration}>
                <View style={styles.outerCircle}>
                  <View style={styles.innerCircle}>
                    <Ionicons name="shield-checkmark-outline" size={70} color={COLORS.PRIMARY_GREEN} />
                  </View>
                </View>
              </View>
              <Text style={styles.emptyTitle}>Your Inventory is Safe</Text>
              <Text style={styles.emptySubtitle}>
                No critical alerts to show right now. We will notify you when stock runs low.
              </Text>
              <TouchableOpacity style={styles.refreshButton} onPress={() => setLoading(true)}>
                <Text style={styles.refreshText}>Sync Data</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  headerContainer: {
    backgroundColor: COLORS.WHITE,
    paddingBottom: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "android" ? 45 : 10,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: COLORS.BACKGROUND,
    alignItems: "center", justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row", 
    alignItems: "center"
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: "800",
    color: "black",
    marginRight: 8 
  },
  bellBadge: { 
    backgroundColor: "#E8F5E9",
    padding: 6, 
    borderRadius: 12 
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 25,
  },
  statCard: {
    width: width * 0.43,
    backgroundColor: "#F2F2F7",
    paddingVertical: 15,
    borderRadius: 22, 
    alignItems: "center",
  },
  statNumber: { 
    fontSize: 24,
    fontWeight: "800", 
    color: COLORS.TEXT_MAIN 
  },
  statLabel: { 
    fontSize: 13, 
    fontWeight: "600", 
    color: COLORS.TEXT_SUB, 
    marginTop: 4
  },
  card: {
    backgroundColor: COLORS.WHITE, 
    borderRadius: 16,
    padding: 16, 
    marginBottom: 12, 
    elevation: 2,
   },
  cardTitle: { 
    flex: 1, 
    fontSize: 16, 
    fontWeight: "700", 
    color: COLORS.TEXT_MAIN, 
    marginLeft: 8 
  },
  cardMessage: { 
    fontSize: 14, 
    color: COLORS.TEXT_SUB, 
    lineHeight: 20
  },
  emptyContent: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    marginTop: 40
  },
  emptyIllustration: { 
    marginBottom: 30, 
    alignItems: "center", 
    justifyContent: "center"
  },
  outerCircle: {
    width: 160, 
    height: 160, 
    borderRadius: 80,
    backgroundColor: "#E8F5E9", 
    alignItems: "center",
    justifyContent: "center", 
    opacity: 0.6,
  },
  innerCircle: {
    width: 110, 
    height: 110, 
    borderRadius: 55,
    backgroundColor: COLORS.WHITE, 
    alignItems: "center",
    justifyContent: "center", 
    elevation: 10,
    shadowColor: COLORS.PRIMARY_GREEN, 
    shadowOpacity: 0.2, 
    shadowRadius: 20,
  },
  emptyTitle: { 
    fontSize: 22, 
    fontWeight: "bold", 
    color: COLORS.TEXT_MAIN
  },
  emptySubtitle: {
    fontSize: 15, 
    color: COLORS.TEXT_SUB, 
    textAlign: "center",
    marginTop: 12, 
    paddingHorizontal: 40, 
    lineHeight: 22,
  },
  refreshButton: {
    marginTop: 35, 
    paddingHorizontal: 35, 
    paddingVertical: 14,
    borderRadius: 20, 
    backgroundColor: COLORS.PRIMARY_GREEN, 
    elevation: 5,
  },
  refreshText: { 
    color: COLORS.WHITE, 
    fontWeight: "700", 
    fontSize: 16
  },
});