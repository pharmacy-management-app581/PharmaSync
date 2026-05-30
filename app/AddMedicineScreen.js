import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { View, Text, TextInput, Alert, StyleSheet, TouchableOpacity, Image, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { auth, db } from "../config/firebase";
import { addMedicine, updateMedication } from "../services/medicineService";
import { doc, getDoc, getDocs, collection } from "firebase/firestore";
import { checkStockLevels, checkExpiryDates } from "../services/alertService";

export default function AddMedicineScreen() {
  const router = useRouter();
  const {
  mode,
  id,
  name: scannedName,
  dci: scannedDci,
  price: scannedPrice,
  expiryDate: scannedExpiry,
  quantity: scannedQuantity,
  pharmacyId,
} = useLocalSearchParams();
  const [name, setName] = useState(scannedName || "");
  const [dci, setDci] = useState(scannedDci || "");
  const [price, setPrice] = useState(scannedPrice || "");
  const [quantity, setQuantity] = useState(scannedQuantity || "");
  const [expiry, setExpiry] = useState(scannedExpiry || "");
  const [hasError, setHasError] = useState(false);

  const handleExpiryChange = (text) => {
    let cleanText = text.replace(/[^0-9]/g, ""); 
    if (cleanText.length > 2) {
      cleanText = cleanText.substring(0, 2) + "/" + cleanText.substring(2, 4);
    }
    setExpiry(cleanText);
  };
  useEffect(() => {
  if (name) setName(name);
  if (dci) setDci(dci);
  if (price) setPrice(price);
  if (expiry) setExpiry(expiry);
}, []);
  const handleSave = async () => {
  if (!name || !dci || !price || !quantity || !expiry) {
    Alert.alert("Error", "Please fill in all fields");
    return;
  }
  try {
    if (mode === "edit") {
      const success = await updateMedication(id, {
        name,
        dci,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        expiryDate: expiry,
      });
      await checkStockLevels(pharmacyId);
      await checkExpiryDates(pharmacyId);

      if (success) {
        Alert.alert("Success", "Medicine updated successfully", [
          { text: "OK", onPress: () => router.back() },
        ]);
      } else {
        Alert.alert("Error", "Update failed");
      }
      return;
    }
    const userId = auth.currentUser?.uid;
    const userDoc = await getDoc(doc(db, "users", userId));
    const autoPharmacyId = userDoc.data()?.pharmacyId;

    const result = await addMedicine({
      pharmacyId: autoPharmacyId,
      name,
      dci,
      price: parseFloat(price),
      quantity: parseInt(quantity),
      expiryDate: expiry,
    });
    await checkStockLevels(autoPharmacyId);
    await checkExpiryDates(autoPharmacyId);
    if (result) {
      Alert.alert("Success", "Medicine added successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    }
  } catch (error) {
    console.log(error);
    Alert.alert("Error", "Something went wrong");
  }
};
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollWrapper}
    >
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#333" />
        </TouchableOpacity>
        <Image
          source={require("../assets/images/logo.jpg")}
          style={styles.bigLogo}
          resizeMode="contain"
        />
        <Text style={styles.mainTitle}>Add Medicine</Text>
      </View>
      <View style={styles.formCard}>
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons name="pill" size={20} color="#4CAF50" />
            <Text style={styles.label}> Medicine Name:</Text>
          </View>
          <TextInput
            style={[styles.input, hasError && !name && styles.errorInput]}
            placeholder="e.g. Doliprane"
            onChangeText={setName}
            value={name}
          />
        </View>
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons
              name="flask-outline"
              size={20}
              color="#4CAF50"
            />
            <Text style={styles.label}> DCI:</Text>
          </View>
          <TextInput
            style={[styles.input, hasError && !dci && styles.errorInput]}
            placeholder="e.g. Paracetamol"
            onChangeText={setDci}
            value={dci}
          />
        </View>
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons
              name="cash-register"
              size={20}
              color="#4CAF50"
            />
            <Text style={styles.label}> Price (DA):</Text>
          </View>
          <TextInput
            style={[styles.input, hasError && !price && styles.errorInput]}
            placeholder="0.00"
            keyboardType="numeric"
            onChangeText={setPrice}
            value={price}
          />
        </View>
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons
              name="clipboard-check-outline"
              size={20}
              color="#4CAF50"
            />
            <Text style={styles.label}> Quantity:</Text>
          </View>
          <TextInput
            style={[styles.input, hasError && !quantity && styles.errorInput]}
            placeholder="0"
            keyboardType="numeric"
            onChangeText={setQuantity}
            value={quantity}
          />
        </View>
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={20}
              color="#FF9800"
            />
            <Text style={styles.label}> Expiry Date (MM/YY):</Text>
          </View>
          <View style={styles.dateInputContainer}>
            <MaterialCommunityIcons
              name="calendar-edit"
              size={22}
              color="#888"
              style={styles.dateIcon}
            />
            <TextInput
              style={[
                styles.input,
                styles.paddingForIcon,
                hasError && !expiry && styles.errorInput,
              ]}
              placeholder="MM/YY"
              keyboardType="numeric"
              maxLength={5}
              value={expiry}
              onChangeText={handleExpiryChange}
            />
          </View>
        </View>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
          <Text style={styles.saveText}>{mode === "edit" ? "Modifier Medicine" : "Save Medicine"}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  scrollWrapper: { padding: 20, paddingTop: 40, paddingBottom: 40 },
  headerContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    position: "relative",
  },
  backBtn: {
    position: "absolute",
    left: 0,
    top: 10,
  },
  bigLogo: {
    width: 110,
    height: 110,
    marginBottom: 5,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
  },
  formCard: {
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  inputGroup: { marginBottom: 15 },
  labelRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  label: { fontSize: 15, fontWeight: "600", color: "#444" },
  input: {
    backgroundColor: "#F4F7F6",
    padding: 12,
    borderRadius: 12,
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  errorInput: { borderColor: "#E74C3C", borderWidth: 1.5 },
  dateInputContainer: { position: "relative" },
  dateIcon: { position: "absolute", left: 12, top: 12, zIndex: 1 },
  paddingForIcon: { paddingLeft: 45 },
  saveBtn: {
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    gap: 10,
  },
  saveText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});