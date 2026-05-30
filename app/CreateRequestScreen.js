import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import * as Location from "expo-location";
import { createRequest } from "../services/requestService";
import { getAllPharmacies } from "../services/pharmacyService";
import {
  Alert,
  KeyboardAvoidingView,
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
  LIGHT_GREEN: "#EFFFF4",
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_DARK: "#1C1C1E",
  TEXT_LIGHT: "#636E72",
  BORDER: "#E1E8EE",
};
export default function CreateRequest() {
  const router = useRouter();
  // States للبيانات
  const [medicineName, setMedicineName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState(""); // State الجديد للملاحظات
  const [radius, setRadius] = useState("5");
  const [sendTo, setSendTo] = useState("all");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState(null);
  const [selectedPharmacyName, setSelectedPharmacyName] = useState("");
  const [pharmacies, setPharmacies] = useState([]);
  
  useEffect(() => {
  loadPharmacies();
}, []);

const loadPharmacies = async () => {
  const res = await getAllPharmacies();
  if (res.success) {
    setPharmacies(res.data);
  }
};
  useEffect(() => {
  getLocation();
}, []);
const getLocation = async () => {
  let { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return;

  let loc = await Location.getCurrentPositionAsync({});
  setLocation({
    latitude: loc.coords.latitude,
    longitude: loc.coords.longitude,
  });
};
const handleSendRequest = async () => {
  if (!medicineName || !quantity) {
    Alert.alert("Error", "Fill required fields");
    return;
  }
  if (!location) {
    Alert.alert("Error", "Location not available");
    return;
  }

  setLoading(true);

  const requestData = {
    patientId: auth.currentUser.uid,
    medicationName: medicineName,
    quantity: parseInt(quantity),
    notes,
    radius: parseInt(radius),
    sendTo,
    location,
    pharmacyId: selectedPharmacyId || null, 
  };
  const result = await createRequest(requestData);

  setLoading(false);
  if (result.success) {
    Alert.alert(
      "Success",
      `Request sent to ${result.pharmaciesNotified} pharmacies`,
      [{ text: "OK", onPress: () => router.back() },
        {text: "View",
        onPress: () => { router.push("/ViewRequestsScreen");}}
      ]
    );
  } else {
    Alert.alert("Error", result.error);
  }
};
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>

        <View style={styles.titleWrapper}>
          <MaterialCommunityIcons
            name="clipboard-plus"
            size={19}
            color={COLORS.WHITE}
          />

          <Text style={styles.headerTitle}>Create Request</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionCard}>
            <Text style={styles.label}>Medicine Name</Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="pill"
                size={20}
                color={COLORS.PRIMARY_GREEN}
              />
              <TextInput
                style={styles.input}
                value={medicineName}
                onChangeText={setMedicineName}
                placeholder="e.g. Paracetamol 500mg"
                placeholderTextColor={COLORS.TEXT_LIGHT}
              />
            </View>

            <Text style={[styles.label, { marginTop: 15 }]}>Quantity</Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="plus-box-multiple"
                size={20}
                color={COLORS.PRIMARY_GREEN}
              />
              <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                placeholder="How many boxes?"
                placeholderTextColor={COLORS.TEXT_LIGHT}
              />
            </View>

            <Text style={[styles.label, { marginTop: 15 }]}>
              Additional Notes{" "}
              <Text style={styles.optionalLabel}>(Optional)</Text>
            </Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <MaterialCommunityIcons
                name="note-text-outline"
                size={20}
                color={COLORS.PRIMARY_GREEN}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                placeholder="Add any specific details (e.g. specific brand, dosage instructions)..."
                placeholderTextColor={COLORS.TEXT_LIGHT}
              />
            </View>
          </View>

          <Text style={styles.sectionLabel}>Search Radius</Text>
            <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.radiusScrollContainer}
          >
            {[
              { value: "100", label: "100 ", unit: "m"},
              { value: "200", label: "200 ", unit: "m" },
              { value: "400", label: "400 ", unit: "m" },
              { value: "600", label: "600 ", unit: "m" },
              { value: "800", label: "800 ", unit: "m" },
              { value: "1", label: "1 ", unit: "km" },
              { value: "3", label: "3 ", unit: "km" },
              { value: "5", label: "5 ", unit: "km" },
              { value: "10", label: "10 ", unit: "km" },
              { value: "20", label: "20 ", unit: "km" },
            ].map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[
                  styles.radiusBtn,
                  radius === item.value && styles.activeRadiusBtn,
                ]}
                onPress={() => setRadius(item.value)}
              >
                <Text
                  style={[
                    styles.radiusBtnText,
                    radius === item.value && styles.activeRadiusText,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.radiusUnitText,
                    radius === item.value && styles.activeRadiusUnitText,
                  ]}
                >
                  {item.unit}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.sectionLabel}>Send To</Text>
          <TouchableOpacity
            style={[
              styles.optionCard,
              sendTo === "all" && styles.activeOptionCard,
            ]}
            onPress={() => setSendTo("all")}
          >
            <View style={styles.optionInfo}>
              <MaterialCommunityIcons
                name="store-search"
                size={22}
                color={
                  sendTo === "all" ? COLORS.PRIMARY_GREEN : COLORS.TEXT_LIGHT
                }
              />
              <Text
                style={[
                  styles.optionText,
                  sendTo === "all" && styles.activeOptionText,
                ]}
              >
                All nearby pharmacies
              </Text>
            </View>
            {sendTo === "all" && (
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={COLORS.PRIMARY_GREEN}
              />
            )}
          </TouchableOpacity>
          {pharmacies.length > 0 && (
            <>
          <TouchableOpacity
            style={[
              styles.optionCard,
              sendTo === "specific" && styles.activeOptionCard,
            ]}
            onPress={() => setSendTo("specific")
            }
          >
            <View style={styles.optionInfo}>
              <MaterialCommunityIcons
              name="map-marker-check"
              size={22}
              color={
                sendTo==="specific"
                ?COLORS.PRIMARY_GREEN
                :COLORS.TEXT_LIGHT
              }
              />
              <Text
                style={[
                  styles.optionText,
                  sendTo === "specific" && styles.activeOptionText,
                ]}
              >
                {selectedPharmacyId ? pharmacies.find((p) => p.id === selectedPharmacyId)?.name : "Specific pharmacy"}
              </Text>
            </View>
            {sendTo === "specific" && (
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={COLORS.PRIMARY_GREEN}
              />
            )}
          </TouchableOpacity>
          {sendTo === "specific" && (
            <View style={{ marginTop: 10 }}>
              {pharmacies.filter(p => p.name && p.name.trim() !== "").map((pharmacy) => (
                <TouchableOpacity
                  key={pharmacy.id}
                  onPress={() => {
                    setSelectedPharmacyId(pharmacy.id);
                    setSendTo(null);
                  }}
                  style={{
                    padding: 12,
                    backgroundColor:
                      selectedPharmacyId === pharmacy.id ? "#DFF5E1" : "#fff",
                    borderRadius: 10,
                    marginBottom: 6,
                    borderWidth: 1,
                    borderColor: "#E1E8EE",
                  }}
                >
                  <Text>{pharmacy.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          </>
          )}
          <TouchableOpacity style={styles.mainSubmitBtn} activeOpacity={0.8} onPress={handleSendRequest}>
            {loading ? (
                <Text style={styles.mainSubmitBtnText}>Sending...</Text>
            ) : (
                <>
                    <Text style={styles.mainSubmitBtnText}>Send Request</Text>
                    <MaterialCommunityIcons name="send" size={20} color={COLORS.WHITE} style={{ marginLeft: 10 }}/>
                </>
            )}            
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  headerContainer: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingTop: Platform.OS === "android" ? 20 : 15,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 10,
    shadowColor: COLORS.PRIMARY_GREEN,
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  titleWrapper: { flexDirection: "row", alignItems: "center" },
  headerTitle: {
    color: COLORS.WHITE,
    fontSize: 18,
    fontWeight: "800",
    marginLeft: 10,
  },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 12,
  },
  scrollContent: { padding: 20 },
  sectionCard: {
    backgroundColor: COLORS.WHITE,
    padding: 20,
    borderRadius: 20,
    elevation: 3,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.TEXT_DARK,
    marginBottom: 8,
  },
  optionalLabel: { fontSize: 12, fontWeight: "400", color: COLORS.TEXT_LIGHT }, 
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
  },

  textAreaContainer: { height: 100, alignItems: "flex-start", paddingTop: 12 },
  input: { flex: 1, marginLeft: 10, fontSize: 15, color: COLORS.TEXT_DARK },
  textArea: { textAlignVertical: "top" }, 

  sectionLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.TEXT_DARK,
    marginBottom: 15,
    marginLeft: 5,
  },
  radiusScrollContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 20,
    paddingBottom: 5,
  },
  radiusBtn: {
    width: 75,
    marginHorizontal: 5,
    backgroundColor: COLORS.WHITE,
    height: 45,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  activeRadiusBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    borderColor: COLORS.PRIMARY_GREEN,
  },
  radiusBtnText: { color: COLORS.TEXT_LIGHT, fontWeight: "700" },
  activeRadiusText: { color: COLORS.WHITE },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.WHITE,
    padding: 18,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  activeRadiusUnitText: {
  color: COLORS.WHITE,
  },
  radiusUnitText: {
  fontSize: 14,
  fontWeight: "700",
  color: COLORS.TEXT_LIGHT,
  marginLeft: 3,
  },
  activeOptionCard: {
    borderColor: COLORS.PRIMARY_GREEN,
    backgroundColor: COLORS.LIGHT_GREEN,
  },
  optionInfo: { flexDirection: "row", alignItems: "center" },
  optionText: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.TEXT_DARK,
  },
  activeOptionText: { color: COLORS.PRIMARY_GREEN },
  mainSubmitBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    height: 60,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  mainSubmitBtnText: { color: COLORS.WHITE, fontSize: 18, fontWeight: "800" },
});