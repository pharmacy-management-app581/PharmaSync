import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { auth } from "../config/firebase";
import { addPharmacy } from "../services/pharmacyService";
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
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_DARK: "#1C1C1E",
  TEXT_LIGHT: "#636E72",
  BORDER: "#E1E8EE",
  INPUT_BG: "#F2F2F7",
};

export default function AddPharmacyScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [phone, setPhone] = useState("");
  const handleSave = async () => {
  if (!name || !address || !hours || !phone) {
    Alert.alert("Missing Info", "Please fill in all fields.");
    return;
  }

  try {
    const result = await addPharmacy ({
      name,
      address,
      phone,
      ownerId: auth.currentUser.uid,
      openingHours: hours,
    });

    if (result.success) {
      Alert.alert("Success ✅", "Pharmacy saved!", [
        {
          text: "OK",
          onPress: () => {
            setName("");
            setAddress("");
            setHours("");
            setPhone("");
          },
        },
      ]);
    } else {
      Alert.alert("Error", result.error);
    }
  } catch (error) {
    console.log("ADD PHARMACY ERROR:", error);
    Alert.alert("Error", "Something went wrong");
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/LoginScreen")} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pharmacy Profile</Text>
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
          <View style={styles.iconSection}>
            <View style={styles.mainIconCircle}>
              <MaterialCommunityIcons
                name="store-edit"
                size={50}
                color={COLORS.PRIMARY_GREEN}
              />
            </View>
            <Text style={styles.mainTitle}>Pharmacy Information</Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pharmacy Name</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="store"
                  size={20}
                  color={COLORS.PRIMARY_GREEN}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter pharmacy name"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location (Address)</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={20}
                  color={COLORS.PRIMARY_GREEN}
                />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 123 Main Street, Algiers"
                  value={address}
                  onChangeText={setAddress}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Opening Hours</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={20}
                  color={COLORS.PRIMARY_GREEN}
                />
                <TextInput
                  style={styles.input}
                  placeholder="08:00 - 22:00"
                  keyboardType="numbers-and-punctuation"
                  value={hours}
                  onChangeText={(text) => {
                    const formatted = text.replace(/[^0-9: \-]/g, "");
                    setHours(formatted);
                  }}
                />

                <View style={styles.hBadge}>
                  <Text style={styles.hText}>H</Text>
                </View>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="phone"
                  size={20}
                  color={COLORS.PRIMARY_GREEN}
                />
                <TextInput
                  style={styles.input}
                  placeholder="05XX XX XX XX"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveBtnText}>Save </Text>
            <MaterialCommunityIcons
              name="check-decagram"
              size={22}
              color={COLORS.WHITE}
              style={{ marginLeft: 10 }}
            />
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: Platform.OS === "android" ? 45 : 20,
  },
  headerTitle: { color: COLORS.WHITE, fontSize: 18, fontWeight: "800" },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 12,
  },
  scrollContent: { padding: 20, paddingBottom: 40 },
  iconSection: { alignItems: "center", marginBottom: 25 },
  mainIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#EFFFF4",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.TEXT_DARK,
    marginBottom: 5,
  },
  formCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 25,
    padding: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  inputGroup: { marginBottom: 18 },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.TEXT_DARK,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.INPUT_BG,
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  input: { flex: 1, marginLeft: 12, fontSize: 15, color: COLORS.TEXT_DARK },
  hBadge: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_GREEN,
  },
  hText: {
    color: COLORS.PRIMARY_GREEN,
    fontWeight: "bold",
    fontSize: 14,
  },
  saveBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    height: 60,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    elevation: 4,
    shadowColor: COLORS.PRIMARY_GREEN,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
  },
  saveBtnText: { color: COLORS.WHITE, fontSize: 22, fontWeight: "bold" },
});