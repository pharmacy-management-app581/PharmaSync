import * as OCR from "../services/ocrService";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState, useEffect  } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
    Animated,
    Easing,
    Image,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const DataField = ({ label, value }) => (
  <View style={styles.dataRow}>
    <Text style={styles.dataLabel}>{label}</Text>
    <Text style={styles.dataValue}>{value}</Text>
  </View>
);
export default function ScanMedicineScreen() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraRef, setCameraRef] = useState(null);

  useEffect(() => {
  (async () => {
    const { status } = requestPermission();
    requestPermission(status === "granted");
  })();
}, []);
  const translateY = useRef(new Animated.Value(0)).current;
  const startScanningAnimation = () => {
    translateY.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: 210,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };
  const handleScan = async () => {
  if (!cameraRef) return;
  setIsProcessing(true);
  const result_photo = await cameraRef.takePictureAsync();
  const result = await OCR.extractMedicineFromImage(result_photo.uri);
  setIsProcessing(false);
  if (result.success) {
    setExtractedData({
      name: result.data.name || "",
      dci: result.data.dci || "",
      price: result.data.price || "",
      expiry: result.data.expiryDate || "",
    });
  } else {
    alert("Failed to read medicine");
  }
};
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconCircle}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Scanner</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.content}>
        <View style={styles.cameraFrame}>
          <CameraView
          style={{ width: "100%", height: "100%", borderRadius: 20 }}
          ref={(ref) => setCameraRef(ref)}
          />
        </View>
        {!extractedData && !isProcessing && (
  <TouchableOpacity style={styles.scanBtn} onPress={handleScan}>
    <View style={styles.outerScanCircle}>
      <MaterialCommunityIcons
        name="text-recognition"
        size={35}
        color="#fff"
      />
    </View>
    <Text style={styles.scanBtnText}>Scan Medicine</Text>
  </TouchableOpacity>
)}
        {extractedData && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.resultTitle}>Data Extracted</Text>
            </View>
            <DataField label="Name" value={extractedData.name} />
            <DataField label="DCI" value={extractedData.dci} />
            <DataField label="Price" value={extractedData.price} />
            <DataField label="Expiry" value={extractedData.expiry} />
            <TouchableOpacity
              style={styles.useDataBtn}
              onPress={() => {
                router.push({
                  pathname: "/AddMedicineScreen",
                  params: {
                    name: extractedData.name,
                    dci: extractedData.dci,
                    price: extractedData.price,
                    expiryDate: extractedData.expiry,
                  },
                });
              }}
            >
              <Text style={styles.useDataText}>Confirm & Add</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    marginTop: 20,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 50,
  },
  cameraFrame: {
    width: "85%",
    height: 280,
    backgroundColor: "#000",
    borderRadius: 20,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
  },
  corner: {
    position: "absolute",
    width: 20,
    height: 20,
    borderColor: "#4CAF50",
  },
  topLeft: { top: 15, left: 15, borderLeftWidth: 4, borderTopWidth: 4 },
  topRight: { top: 15, right: 15, borderRightWidth: 4, borderTopWidth: 4 },
  bottomLeft: {
    bottom: 15,
    left: 15,
    borderLeftWidth: 4,
    borderBottomWidth: 4,
  },
  bottomRight: {
    bottom: 15,
    right: 15,
    borderRightWidth: 4,
    borderBottomWidth: 4,
  },
  laserLine: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    height: 3,
    backgroundColor: "#4CAF50",
    shadowColor: "#4CAF50",
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  hintText: { color: "#666", marginTop: 150 },
  scanBtn: { alignItems: "center", marginTop: 30 },
  outerScanCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
  },
  scanBtnText: { color: "#4CAF50", fontWeight: "bold", marginTop: 10 },
  resultCard: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    position: "absolute",
    bottom: 20,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  resultTitle: { fontSize: 18, fontWeight: "bold", marginLeft: 10 },
  dataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dataLabel: { color: "#888" },
  dataValue: { fontWeight: "bold" },
  useDataBtn: {
    backgroundColor: "#333",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    borderRadius: 12,
    marginTop: 15,
  },
  useDataText: { color: "#fff", fontWeight: "bold", marginRight: 10 },
});