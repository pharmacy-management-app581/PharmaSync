import { MaterialCommunityIcons } from "@expo/vector-icons"; // مكتبة الأيقونات
import { useLocalSearchParams, useRouter } from "expo-router"; // مكتبة التنقل بين الصفحات
import { useEffect, useState, useRef } from "react";
import { auth, db } from "../config/firebase";
import { doc, getDoc, collection, query, where, onSnapshot } from "firebase/firestore";
import { Alert, FlatList, Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { getMedications, searchMedications, deleteMedication, updateMedication, addMedication, addMedicine } from "../services/medicineService";
import { listenToAlerts } from "../services/alertService";

export default function InventoryScreen() {
const { pharmacyId } = useLocalSearchParams();
const router = useRouter(); 
const [medicines, setMedicines] = useState([]);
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
    const realPharmacyId = userDoc.data()?.pharmacyId;
    if (!realPharmacyId) return;
    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", realPharmacyId)
    );
    unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach(d => data.push({ id: d.id, ...d.data() }));
      setMedicines(data);
    });
  };
  setup();
  return () => unsubscribe && unsubscribe();
}, []);
const [searchQuery, setSearchQuery] = useState(""); 
const [isAddModalVisible, setIsAddModalVisible] = useState(false); 
const handleSave = () => {
   Alert.alert( "Confirm Action", "Are you sure you want to save changes to the inventory?",
     [ { text: "Cancel", style: "cancel" }, 
      { text: "Yes, Save", onPress: () => Alert.alert("Success", "Inventory has been saved successfully!"),

       },
       ], 
      );
     };
const handleUpdate = async (id, data) => {
  const success = await updateMedication(id, data);

  if (success) {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...data } : m))
    );
  } else {
    Alert.alert("Error", "Update failed");
  }
};
const handleDelete = (id, name) => {
Alert.alert("Delete Medicine", `Are you sure you want to delete ${name}?`, [
  { text: "Cancel", style: "cancel" },
  {
    text: "Delete",
    style: "destructive",
    onPress: async () => {
  const success = await deleteMedication(id);

  if (success) {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    Alert.alert("Success", "Medicine deleted");
  } else {
    Alert.alert("Error", "Delete failed");
  }
  }
  },
]);
};
const isExpired = (expiryDate) => {
const [month, year] = expiryDate.split("/").map(Number);
const fullYear = 2000 + year; 
const now = new Date();
const expiry = new Date(fullYear, month - 1);
return expiry < now; 
};
const renderMedicineItem = ({ item }) => {
const expired = isExpired(item.expiryDate); 
return (
  <View style={styles.card}>
    <View style={styles.cardInfo}>
      <Text style={styles.medName}>{item.name}</Text>
      <Text style={styles.medDci}>{item.dci}</Text>
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="package-variant-closed"
            size={14}
            color="#4CAF50"
          />
          <Text style={styles.detailText}>
            {" "}
            Qty: <Text style={styles.boldText}>{item.quantity}</Text>
          </Text>
        </View>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="currency-usd"
            size={14}
            color="#4CAF50"
          />
          <Text style={styles.detailText}>
            {" "}
            Price: <Text style={styles.boldText}>{item.price} DA</Text>
          </Text>
        </View>
      </View>
      <View style={[styles.detailsRow, { marginTop: 8 }]}>
        <View
          style={[
            styles.detailItem,
            { backgroundColor: expired ? "#FFEBEB" : "#FFF4E5" },
          ]}
        >
          <MaterialCommunityIcons
            name={expired ? "alert-circle" : "calendar-clock"}
            size={14}
            color={expired ? "#E74C3C" : "#FF9800"}
          />
          <Text style={styles.detailText}>
            Expiry:{" "}
            <Text
              style={[
                styles.boldText,
                { color: expired ? "#E74C3C" : "#FF9800" },
              ]}
            >
              {item.expiryDate} {expired ? "(Expired!)" : ""}
            </Text>
          </Text>
        </View>
      </View>
    </View>
    <View style={styles.actions}>
      <TouchableOpacity style={styles.actionBtn} onPress={() => 
  router.push({
    pathname: "/AddMedicineScreen",
    params: {
      mode: "edit",
      id: item.id,
      name: item.name,
      dci: item.dci,
      price: item.price.toString(),
      quantity: item.quantity.toString(),
      expiryDate: item.expiryDate,
      pharmacyId: medicines[0]?.pharmacyId || pharmacyId,
    },
  })
}>
        <MaterialCommunityIcons
          name="pencil-outline"
          size={22}
          color="#4CAF50"
        />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionBtn, styles.deleteBtnBg]}
        onPress={() => handleDelete(item.id, item.name)}
      >
        <MaterialCommunityIcons
          name="trash-can-outline"
          size={22}
          color="#E74C3C"
        />
      </TouchableOpacity>
    </View>
  </View>
);
};
return (
<View style={styles.container}>
  <View style={styles.header}>
    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
      <MaterialCommunityIcons name="arrow-left" size={30} color="#333" />
    </TouchableOpacity>
    <View style={styles.titleContainer}>
      <Image
        source={require("../assets/images/logo.jpg")}
        style={styles.appLogo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Inventory Management</Text>
    </View>
  </View>
  <View style={styles.searchContainer}>
    <MaterialCommunityIcons name="magnify" size={24} color="#888" />
    <TextInput
      style={styles.searchInput}
      placeholder="Search medicine..."
      value={searchQuery}
      onChangeText={setSearchQuery}
    />
  </View>
  <FlatList
    data={medicines.filter((m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()),
    )}
    keyExtractor={(item) => item.id}
    renderItem={renderMedicineItem}
    contentContainerStyle={{ paddingBottom: 160 }}
    showsVerticalScrollIndicator={false}
  />
  <TouchableOpacity
    style={styles.fab}
    onPress={() => setIsAddModalVisible(true)}
  >
    <MaterialCommunityIcons name="plus" size={32} color="#fff" />
  </TouchableOpacity>
  <Modal
    visible={isAddModalVisible}
    animationType="slide"
    transparent={true}
  >
    <View style={styles.modalOverlay}>
      <TouchableOpacity
        style={styles.modalBgClose}
        activeOpacity={1}
        onPress={() => setIsAddModalVisible(false)}
      />
      <View style={styles.modalContent}>
        <View style={styles.modalIndicator} />
        <Text style={styles.modalTitle}>Add New Medicine</Text>
        <TouchableOpacity
          style={styles.modalOption}
          onPress={() => {
            setIsAddModalVisible(false);
            router.push("/AddMedicineScreen");
          }}
        >
          <View style={[styles.iconBox, { backgroundColor: "#E8F5E9" }]}>
            <MaterialCommunityIcons
              name="form-select"
              size={26}
              color="#4CAF50"
            />
          </View>
          <Text style={styles.optionLabel}>Add Manually</Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color="#CCC"
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.modalOption}
          onPress={() => {
            setIsAddModalVisible(false);
            router.push("/ScanMedicineScreen");
          }}
        >
          <View style={[styles.iconBox, { backgroundColor: "#E3F2FD" }]}>
            <MaterialCommunityIcons
              name="barcode-scan"
              size={26}
              color="#2196F3"
            />
          </View>
          <Text style={styles.optionLabel}>Scan Medicine</Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color="#CCC"
          />
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
</View>
);
}
const styles = StyleSheet.create({
container: {
flex: 1,
backgroundColor: "#F4F7F6",
paddingHorizontal: 20,
paddingTop: 50,
},
header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
titleContainer: { flex: 1, alignItems: "center", paddingRight: 35 },
appLogo: { width: 50, height: 50, marginBottom: 5 },
backBtn: { padding: 5 },
title: {
fontSize: 20,
fontWeight: "800",
color: "#2D3436",
textAlign: "center",
},
searchContainer: {
flexDirection: "row",
backgroundColor: "#FFF",
padding: 12,
borderRadius: 16,
alignItems: "center",
marginBottom: 15,
elevation: 2,
},
searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
card: {
backgroundColor: "#FFF",
borderRadius: 20,
padding: 15,
flexDirection: "row",
justifyContent: "space-between",
alignItems: "center",
marginBottom: 12,
borderWidth: 1,
borderColor: "#EEE",
},
cardInfo: { flex: 1 },
medName: { fontSize: 17, fontWeight: "700", color: "#333" },
medDci: { fontSize: 13, color: "#999", marginBottom: 8 },
detailsRow: { flexDirection: "row", gap: 8 },
detailItem: {
flexDirection: "row",
alignItems: "center",
backgroundColor: "#F0F2F5",
paddingVertical: 4,
paddingHorizontal: 8,
borderRadius: 6,
},
detailText: { fontSize: 11, color: "#555", marginLeft: 4 },
boldText: { fontWeight: "800", color: "#4CAF50" },
actions: { flexDirection: "row", gap: 6 },
actionBtn: { backgroundColor: "#F0F9F1", padding: 8, borderRadius: 10 },
deleteBtnBg: { backgroundColor: "#FFF1F0" },
fab: {
position: "absolute",
right: 25,
bottom: 25,
backgroundColor: "#4CAF50",
width: 60,
height: 60,
borderRadius: 30,
alignItems: "center",
justifyContent: "center",
elevation: 5,
},
modalOverlay: {
flex: 1,
backgroundColor: "rgba(0,0,0,0.5)",
justifyContent: "flex-end",
},
modalBgClose: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
modalContent: {
backgroundColor: "#FFF",
borderTopLeftRadius: 30,
borderTopRightRadius: 30,
padding: 25,
paddingBottom: 40,
},
modalIndicator: {
width: 40,
height: 5,
backgroundColor: "#EEE",
borderRadius: 10,
alignSelf: "center",
marginBottom: 20,
},
modalTitle: {
fontSize: 18,
fontWeight: "800",
color: "#333",
marginBottom: 20,
},
modalOption: {
flexDirection: "row",
alignItems: "center",
backgroundColor: "#F9F9F9",
padding: 15,
borderRadius: 15,
marginBottom: 10,
},
iconBox: {
width: 45,
height: 45,
borderRadius: 12,
alignItems: "center",
justifyContent: "center",
marginRight: 15,
},
optionLabel: { flex: 1, fontSize: 16, fontWeight: "600", color: "#444" },
});
