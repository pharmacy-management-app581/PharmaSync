import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth, db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";
import { listenToPharmacyRequests, respondToRequest } from "../services/requestService";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const COLORS = {
  PRIMARY_GREEN: "#1B9944",
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_DARK: "#1C1C1E",
  TEXT_LIGHT: "#636E72",
  BORDER: "#E0E0E0",
  INPUT_BG: "#F4F4F7",
  CANCEL_GREY: "#B0BEC5",
};

export default function IncomingRequestsScreen() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pharmacyId, setPharmacyId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

useEffect(() => {
    const setup = async () => {
    const userId = auth.currentUser?.uid;
    const userDoc = await getDoc(doc(db, "users", userId));
    const pid = userDoc.data()?.pharmacyId;
    setPharmacyId(pid);

    const unsubscribe = listenToPharmacyRequests(pid, (data) => {
      setRequests(data);
      setLoading(false);
    });
    return unsubscribe;
  };
  let unsub;
  setup().then(u => unsub = u);
  return () => unsub && unsub();
}, []);

  const handleOpenAnswer = (request) => {
  setSelectedRequest(request);
  setPrice("");
  setQuantity("");
  setNotes("");
  setModalVisible(true);
};
  const handleSendOffer = async () => {
  if (!price || !quantity) {
    Alert.alert("Error", "Please enter both price and quantity.");
    return;
  }
  const result = await respondToRequest(selectedRequest.id, pharmacyId, {
    price, quantity, notes
  });
  if (result.success) {
    Alert.alert("✅ Success", "Your offer has been sent to the patient!");
    setModalVisible(false);
  } else {
    Alert.alert("Error", result.error);
  }
};

  const renderRequestItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.medName}>{item.medicationName}</Text>
          <Text style={styles.qtyText}>Requested Qty: {item.quantity}</Text>
        </View>
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>New</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons
            name="map-marker"
            size={16}
            color={COLORS.PRIMARY_GREEN}
          />
          <Text style={styles.infoText}>{item.radius} km radius</Text>
          <MaterialCommunityIcons
            name="pill"
            size={16}
            color={COLORS.TEXT_LIGHT}
            style={{ marginLeft: 10 }}
          />
          <Text style={styles.infoText}>{item.notes || "No notes"}</Text>
        </View>
        <TouchableOpacity
          style={styles.answerBtn}
          onPress={() => handleOpenAnswer(item)}
        >
          <Text style={styles.answerBtnText}>Answer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Incoming Requests 🔔</Text>
        <View style={{ width: 40 }} />
      </View>
        {loading ? (
        <ActivityIndicator size="large" color={COLORS.PRIMARY_GREEN} style={{ marginTop: 50}} />
      ) : (
      <FlatList
        data={requests}
        renderItem={renderRequestItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={80}
              color={COLORS.BORDER}
            />
            <Text style={styles.emptyText}>No patient requests yet.</Text>
          </View>
        }
      />
    )}

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ width: "100%", alignItems: "center" }}
          >
            <View style={styles.modalContent}>
              <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    Your Offer for {selectedRequest?.medicationName}
                  </Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons
                      name="close"
                      size={26}
                      color={COLORS.TEXT_LIGHT}
                    />
                  </TouchableOpacity>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1.5, marginRight: 10 }}>
                    <Text style={styles.label}>Price per unit (DA)</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.inputField}
                        placeholder="0.00"
                        keyboardType="numeric"
                        value={price}
                        onChangeText={setPrice}
                      />
                      <Text style={styles.unitText}>DA</Text>
                    </View>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Qty Available</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.inputField}
                        placeholder="1"
                        keyboardType="numeric"
                        value={quantity}
                        onChangeText={setQuantity}
                      />
                    </View>
                  </View>
                </View>

                <Text style={styles.label}>Availability Status / Notes</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="e.g., Available, Only 1 left, alternative offered..."
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={notes}
                  onChangeText={setNotes}
                />

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: COLORS.CANCEL_GREY },
                    ]}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.actionBtnText}>Cancel</Text>
                    <Ionicons
                      name="close-circle-outline"
                      size={18}
                      color={COLORS.WHITE}
                      style={{ marginLeft: 8 }}
                    />
                  </TouchableOpacity>
                  <View style={{ width: 12 }} />
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      { backgroundColor: COLORS.PRIMARY_GREEN },
                    ]}
                    onPress={handleSendOffer}
                  >
                    <Text style={styles.actionBtnText}>Send Offer</Text>
                    <Ionicons
                      name="paper-plane-outline"
                      size={18}
                      color={COLORS.WHITE}
                      style={{ marginLeft: 8 }}
                    />
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  header: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: { color: COLORS.WHITE, fontSize: 18, fontWeight: "bold" },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 12,
  },
  listContent: { padding: 20 },
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 18,
    marginBottom: 15,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  medName: { fontSize: 18, fontWeight: "bold", color: COLORS.TEXT_DARK },
  qtyText: { color: COLORS.TEXT_LIGHT, marginTop: 5, fontSize: 14 },
  newBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  newBadgeText: {
    color: COLORS.PRIMARY_GREEN,
    fontSize: 12,
    fontWeight: "bold",
  },
  cardFooter: {
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F2F2F7",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoRow: { flexDirection: "row", alignItems: "center" },
  infoText: { fontSize: 12, color: COLORS.TEXT_LIGHT, marginLeft: 4 },
  answerBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 12,
  },
  answerBtnText: { color: COLORS.WHITE, fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    width: "100%",
    borderRadius: 25,
    padding: 25,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: COLORS.TEXT_DARK,
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.TEXT_DARK,
    marginBottom: 8,
    marginTop: 10,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.INPUT_BG,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  inputField: {
    flex: 1,
    height: 50,
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.TEXT_DARK,
  },
  unitText: { fontSize: 14, fontWeight: "bold", color: COLORS.TEXT_LIGHT },
  textArea: {
    backgroundColor: COLORS.INPUT_BG,
    borderRadius: 12,
    padding: 15,
    marginBottom: 25,
    fontSize: 14,
    color: COLORS.TEXT_DARK,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    height: 90,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  actionBtnText: { color: COLORS.WHITE, fontWeight: "bold", fontSize: 16 },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: COLORS.TEXT_LIGHT,
    fontSize: 16,
  },
});