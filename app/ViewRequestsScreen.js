import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { listenToRequests, cancelRequest, getRequestResponses, acceptResponse } from "../services/requestService";
import {
    Alert,
    ActivityIndicator,
    FlatList,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const COLORS = {
  PRIMARY_GREEN: "#1B9944",
  LIGHT_GREEN: "#EFFFF4",
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_DARK: "#1C1C1E",
  TEXT_LIGHT: "#636E72",
  BORDER: "#E1E8EE",
  PENDING: "#F1C40F",
  SUCCESS: "#27AE60",
};

export default function ViewRequests() {
  const router = useRouter();
  const [myRequests, setMyRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const userId = auth.currentUser?.uid;
  const unsubscribe = listenToRequests(userId, (data) => {
    setMyRequests(data);
    setLoading(false);
  });
  return () => unsubscribe();
}, []);

  const handleViewResponses = async (request) => {
  setSelectedRequest(request);
  const result = await getRequestResponses(request.id);
  if (result.success) setResponses(result.data);
};

  const handleCancel = async (requestId) => {
  Alert.alert("Cancel Request", "Are you sure?", [
    { text: "No", style: "cancel" },
    {
      text: "Yes", onPress: async () => {
        await cancelRequest(requestId);
      }
    }
  ]);
};

  const handleAccept = async (requestId, responseId) => {
  await acceptResponse(requestId, responseId);
  Alert.alert("✅ Success", "Offer accepted!");
};

 const renderRequestItem = ({ item }) => (
  <View style={styles.requestCard}>
    <View style={styles.cardHeader}>
      <Text style={styles.medicineName}>{item.medicationName}</Text>
      <View style={[styles.statusBadge, {
        backgroundColor: item.status === "accepted" ? COLORS.LIGHT_GREEN : item.status === "cancelled" ? "#FFE5E5" : "#FFF9E6"
      }]}>
        <Text style={[styles.statusText, {
          color: item.status === "accepted" ? COLORS.PRIMARY_GREEN : item.status === "cancelled" ? "#E74C3C" : COLORS.PENDING
        }]}>
          {item.status === "pending" ? "Pending" : item.status === "accepted" ? "Answered" : "Cancelled"}
        </Text>
      </View>
    </View>
    <Text style={styles.cardDetail}>Qty: {item.quantity}</Text>
    <Text style={styles.cardDetail}>
      {item.responses?.length || 0} responses • {item.radius} km radius
    </Text>
    <View style={styles.cardActions}>
      {item.status === "pending" ? (
        <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item.id)}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.viewBtn} onPress={() => handleViewResponses(item)}>
          <Text style={styles.viewBtnText}>View Responses</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

  const renderResponseItem = ({ item }) => (
  <View style={styles.responseCard}>
    <View style={styles.responseInfo}>
      <View style={styles.pharmacyTitleRow}>
        <Text style={styles.pharmacyName}>{item.pharmacy?.name || "Pharmacy"}</Text>
        <Ionicons name="checkmark-circle" size={18} color={COLORS.PRIMARY_GREEN} />
      </View>
      <Text style={styles.availabilityText}>Available</Text>
      <Text style={styles.priceText}>{item.price} DA • {item.quantity} units</Text>
      <Text style={styles.distanceText}>{item.pharmacy?.address || ""}</Text>
    </View>
    <TouchableOpacity
      style={styles.acceptBtn}
      onPress={() => handleAccept(selectedRequest?.id, item.id)}
    >
      <Text style={styles.acceptBtnText}>Accept</Text>
    </TouchableOpacity>
  </View>
);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.WHITE} />
        </TouchableOpacity>
        <View style={styles.titleWrapper}>
          <MaterialCommunityIcons
            name="clipboard-list-outline"
            size={20}
            color={COLORS.WHITE}
          />
          <Text style={styles.headerTitle}>My Requests</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>
    {loading ? (
      <ActivityIndicator size="large" color={COLORS.PRIMARY_GREEN} style={{ marginTop: 50 }} />
    ) : (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Requests History</Text>
        <FlatList
          data={myRequests}
          renderItem={renderRequestItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {"You haven't made any requests yet."}
            </Text>
          }
        />
        {selectedRequest && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Responses for: {selectedRequest.medicationName}</Text>
              <FlatList
                data={responses}
                renderItem={renderResponseItem}
                keyExtractor={(item) => item.id || item.pharmacyId}
                scrollEnabled={false}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No responses yet</Text>
                }
              />
            </>
        )}
      </ScrollView>
    )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  headerContainer: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingTop: Platform.OS === "android" ? 45 : 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  titleWrapper: { flexDirection: "row", alignItems: "center" },
  headerTitle: {
    color: COLORS.WHITE,
    fontSize: 21,
    fontWeight: "800",
    marginLeft: 8,
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 6,
    borderRadius: 10,
  },
  content: { padding: 20 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.TEXT_DARK,
    marginBottom: 15,
  },
  requestCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 15,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  medicineName: { fontSize: 18, fontWeight: "700", color: COLORS.TEXT_DARK },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 12, fontWeight: "700" },
  cardDetail: { color: COLORS.TEXT_LIGHT, fontSize: 14, marginBottom: 4 },
  cardActions: {
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    paddingTop: 12,
  },
  viewBtn: { alignItems: "center" },
  viewBtnText: { color: COLORS.PRIMARY_GREEN, fontWeight: "700", fontSize: 14 },
  cancelBtn: { alignItems: "center" },
  cancelBtnText: { color: "#E74C3C", fontWeight: "700", fontSize: 14 },
  divider: { height: 1, backgroundColor: COLORS.BORDER, marginVertical: 20 },
  responseCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 18,
    padding: 16,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.PRIMARY_GREEN,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  responseInfo: { flex: 1 },
  pharmacyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  pharmacyName: { fontSize: 16, fontWeight: "700", marginRight: 5 },
  availabilityText: {
    color: COLORS.PRIMARY_GREEN,
    fontWeight: "600",
    fontSize: 13,
    marginBottom: 4,
  },
  priceText: { fontWeight: "700", color: COLORS.TEXT_DARK, fontSize: 14 },
  distanceText: { color: COLORS.TEXT_LIGHT, fontSize: 12, marginTop: 2 },
  acceptBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  acceptBtnText: { color: COLORS.WHITE, fontWeight: "700", fontSize: 12 },
  emptyText: {
    textAlign: "center",
    color: COLORS.TEXT_LIGHT,
    marginTop: 40,
    fontSize: 15,
    fontStyle: "italic",
    paddingHorizontal: 20,
  },
});