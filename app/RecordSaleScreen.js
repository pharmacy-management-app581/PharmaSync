import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"; // إضافة مكتبة أيقونات 
import React, { useState, useEffect, useRef } from "react";
import { router } from "expo-router";
import { createSale } from "../services/salesService";
import { getMedications } from "../services/medicineService";
import { auth, db } from "../config/firebase";
import { doc, getDoc, collection, query, where, onSnapshot } from "firebase/firestore";
import { checkStockLevels, checkExpiryDates, listenToAlerts } from "../services/alertService";
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
const COLORS = {
  BACKGROUND: "#F8F9FA",
  CARD: "#FFFFFF",
  ORANGE: "#FF9800",
  GREEN: "#27AE60",
  MED_BLUE: "#3498DB",
  TEXT_BLACK: "#2D3436",
  TEXT_GRAY: "#636E72",
  LIGHT_GREEN: "#E8F5E9",
  LIGHT_ORANGE: "#FFF4E5",
};
export default function RecordSale() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [MEDICINES, setMEDICINES] = useState([]);
  const [pharmacyId, setPharmacyId] = useState(null);
  const [shownAlerts, setShownAlerts] = useState([]);  
  const alertQueue = useRef([]);
  const isShowingAlert = useRef(false);

  const showNextAlert = () => {
  if (alertQueue.current.length === 0) {
    isShowingAlert.current = false;
    return;
  }

  isShowingAlert.current = true;
  const alert = alertQueue.current.shift();
  Alert.alert(
    alert.type === "stock" ? "📦 Low Stock" : "⏰ Expiring Soon",
    alert.message,
    [
      {
        text: "View",
        onPress: () => {
          router.push("/AlertsScreen");
          showNextAlert(); 
        },
      },
      {
        text: "OK",
        style: "cancel",
        onPress: showNextAlert, 
      },
    ]
  );
};
  useEffect(() => {
  let unsubscribe;

  const setup = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
 
    const userDoc = await getDoc(doc(db, "users", userId));
    const pharmacyId = userDoc.data()?.pharmacyId;

    if (!pharmacyId) return;
    unsubscribe = listenToAlerts(pharmacyId, (data) => {
      
      data.forEach((alert) => {
        setShownAlerts(prev => {
          if (prev.includes(alert.id)) return prev;

          alertQueue.current.push(alert);

          if (!isShowingAlert.current) {
            showNextAlert();
          }

          return [...prev, alert.id];
        });
      });
    });
  };

  setup();

  return () => {
    if (unsubscribe) unsubscribe();
  };
}, []);
useEffect(() => {
  let unsubscribe;
  const setup = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;
    const userDoc = await getDoc(doc(db, "users", userId));
    const pid = userDoc.data()?.pharmacyId;
    if (!pid) return;
    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", pid)
    );
    unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() }));
      setMEDICINES(data);
    });
  };
  setup();
  return () => unsubscribe && unsubscribe();
}, []);
  const addToCart = (medicine) => {
    const existingItem = cart.find((item) => item.id === medicine.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === medicine.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { ...medicine, quantity: 1 }]);
    }
  };
  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };
  const calculateTotal = () =>
    cart.reduce((sum, item) => sum +(parseFloat (item.price) || 0) * item.quantity, 0);
  const filteredMedicines = MEDICINES.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Record Sale</Text>
          <View style={styles.headerIconBg}>
            <Ionicons name="cart" size={22} color={COLORS.TEXT_BLACK} />
          </View>
        </View>
        <View style={styles.searchSection}>
          <Ionicons
            name="search"
            size={20}
            color={COLORS.TEXT_GRAY}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={styles.input}
            placeholder="Search for medicine..."
            placeholderTextColor={COLORS.TEXT_GRAY}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Selected Items:</Text>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={() => (
              <View style={{ alignItems: "center", marginTop: 20 }}>
                <Text style={{ color: "#636E72", fontSize: 14 }}>
                  Your cart is empty.
                </Text>
              </View>
            )}
            renderItem={({ item }) => (
              <View style={styles.cartItem}>
                <View
                  style={[
                    styles.medIconContainer,
                    { backgroundColor: COLORS.LIGHT_GREEN },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="pill"
                    size={20}
                    color={COLORS.GREEN}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemSub}>
                    {item.quantity} x {item.price} DA
                  </Text>
                </View>
                <Text style={styles.priceBlack}>
                  {item.price * item.quantity} DA
                </Text>
                <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color="#E74C3C"
                    style={{ marginLeft: 15 }}
                  />
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
        <View style={{ maxHeight: 250, paddingBottom: 10 }}>
          <Text style={styles.sectionTitle}>Available Medicines:</Text>
          <FlatList
            data={filteredMedicines}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 20 }}
            ListEmptyComponent={() => (
              <View style={{ alignItems: "center", marginTop: 20 }}>
                <Text style={{ color: "#636E72", fontSize: 14 }}>
                  No medicines available in stock.
                </Text>
              </View>
            )}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.medicineCard}
                onPress={() => addToCart(item)}
              >
                <View
                  style={[
                    styles.medIconContainer,
                    { backgroundColor: COLORS.LIGHT_ORANGE },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={item.type === "pill" ? "pill" : "medical-bag"}
                    size={24}
                    color={COLORS.ORANGE}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.medNameText}>{item.name}</Text>
                  <Text style={styles.medDescText}>{item.desc}</Text>
                </View>
                <Text style={styles.priceBlack}>{item.price} DA</Text>
                <View style={styles.addBtnSmall}>
                  <Ionicons name="add" size={18} color={COLORS.ORANGE} />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount:</Text>
            <Text style={styles.totalValue}>{calculateTotal()} DA</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={async () => {
              if (cart.length === 0) {
                Alert.alert("Error", "Cart is empty");
                return;
              }
              const userId = auth.currentUser?.uid;
              const userDoc = await getDoc(doc(db, "users", userId));
              const pharmacyId = userDoc.data()?.pharmacyId;

              const result = await createSale({
                pharmacyId,
                items: cart,
                totalAmount: calculateTotal(),
              });
              if (result.success) {
                const freshUserId = auth.currentUser?.uid;
                const freshUserDoc = await getDoc(doc(db, "users", freshUserId));
                const freshPharmacyId = freshUserDoc.data()?.pharmacyId;
                
                await checkStockLevels(pharmacyId);
                await checkExpiryDates(pharmacyId);
                Alert.alert("Success", "Sale completed! New cart started");
                setCart([]);
              } else {
                Alert.alert("Error", result.error);
              }
            }}
          >
            <Ionicons
              name="checkmark-circle"
              size={22}
              color="#fff"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.checkoutText}>Complete Sale</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.TEXT_BLACK,
    marginRight: 8,
  },
  headerIconBg: { backgroundColor: "#eee", padding: 6, borderRadius: 10 },
  searchSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.CARD,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 8,
    elevation: 2,
  },
  input: { flex: 1, height: 40, color: COLORS.TEXT_BLACK, fontSize: 16 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 20,
    marginBottom: 12,
    color: COLORS.TEXT_BLACK,
    opacity: 0.8,
  },
  cartList: { paddingHorizontal: 20 },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.CARD,
    padding: 12,
    borderRadius: 15,
    marginBottom: 10,
    elevation: 1,
  },
  medIconContainer: {
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: { fontSize: 15, fontWeight: "bold", color: COLORS.TEXT_BLACK },
  itemSub: { fontSize: 12, color: COLORS.TEXT_GRAY },
  priceBlack: { fontSize: 16, fontWeight: "bold", color: COLORS.TEXT_BLACK },
  medicineCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.CARD,
    padding: 12,
    borderRadius: 18,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  medNameText: { fontSize: 16, fontWeight: "bold", color: COLORS.TEXT_BLACK },
  medDescText: { fontSize: 12, color: COLORS.TEXT_GRAY },
  addBtnSmall: {
    marginLeft: 10,
    backgroundColor: COLORS.LIGHT_ORANGE,
    borderRadius: 8,
    padding: 2,
  },
  emptyCart: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.5,
  },
  emptyText: { color: COLORS.TEXT_GRAY, fontSize: 16, marginTop: 10 },
  footer: {
    padding: 25,
    backgroundColor: COLORS.CARD,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 10,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  totalLabel: { fontSize: 16, color: COLORS.TEXT_GRAY, fontWeight: "600" },
  totalValue: { fontSize: 26, fontWeight: "bold", color: COLORS.TEXT_BLACK },
  checkoutBtn: {
    backgroundColor: COLORS.GREEN,
    padding: 18,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  checkoutText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});