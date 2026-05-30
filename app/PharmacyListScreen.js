import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { searchNearbyPharmacies, isPharmacyOpen, filterPharmacies } from "../services/pharmacyService";
import { smartSearch } from "../services/searchService";
import { useState, useEffect, useRef } from "react";
import { auth } from "../config/firebase";
import { listenToRequestCount } from "../services/requestService";
import {
  ActivityIndicator,
  Alert,
  FlatList,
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
  PRIMARY_GREEN: "#27AE60",
  BACKGROUND: "#F8F9FB",
  WHITE: "#FFFFFF",
  TEXT_MAIN: "#1C1C1E",
  TEXT_SUB: "#8E8E93",
  BORDER: "#DFE6E9",
};

export default function PharmacyListScreen() {
  const router = useRouter();
  const flatListRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pharmacies, setPharmacies] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ openOnly: false, maxDistance: 5 });
  const [requestCount, setRequestCount] = useState(0);
  const [searchType, setSearchType] = useState(null);
  const [pharmacyStock, setPharmacyStock] = useState([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    const unsubscribe = listenToRequestCount(
      (count) => setRequestCount(count),
      "patient",
      userId
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const setup = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required");
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const result = await searchNearbyPharmacies({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      }, 5);
      if (result.success) {
        setPharmacies(result.data);
        setFiltered(result.data);
      }
      setLoading(false);
    };
    setup();
  }, []);

  useEffect(() => {
  setFiltered(filterPharmacies(pharmacies, filters));
}, [filters, pharmacies]);

  useEffect(() => {
    if (searchQuery.length === 0) {
      setSearchType(null);
      setPharmacyStock([]);
      setSelectedPharmacy(null);
      setFiltered(pharmacies);
      return;
    }
    const delay = setTimeout(() => handleSmartSearch(), 500);
    return () => clearTimeout(delay);
  }, [searchQuery]);

  const handleSmartSearch = async () => {
    setLoading(true);
    const res = await smartSearch(searchQuery);
    if (res.success) {
      setSearchType(res.type);
      if (res.type === "pharmacy" && res.stock) {
        setSelectedPharmacy(res.selectedPharmacy);
        setPharmacyStock(res.stock);
        setFiltered([]);
      } else if (res.type === "medicine") {
        setFiltered(res.data);
        setPharmacyStock([]);
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
        }, 100);
      } else {
        setFiltered([]);
        setPharmacyStock([]);
      }
    }
    setLoading(false);
  };

  const renderFilters = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 8 }}
    >
      {[
        { label: "Open Now", key: "openOnly", isToggle: true },
        { label: "100 m", key: "maxDistance", value: 0.1 },
        { label: "200 m", key: "maxDistance", value: 0.2 },
        { label: "400 m", key: "maxDistance", value: 0.4 },
        { label: "600 m", key: "maxDistance", value: 0.6 },
        { label: "800 m", key: "maxDistance", value: 0.8 },
        { label: "1 km", key: "maxDistance", value: 1 },
        { label: "3 km", key: "maxDistance", value: 3 },
        { label: "5 km", key: "maxDistance", value: 5 },
        { label: "10 km", key: "maxDistance", value: 10 },
        { label: "20 km", key: "maxDistance", value: 20 },
      ].map((f) => {
        const isActive = f.isToggle ? filters.openOnly : filters.maxDistance === f.value;
        return (
          <TouchableOpacity
            key={f.label}
            onPress={() => {
              if (f.isToggle) {
                setFilters({ ...filters, openOnly: !filters.openOnly });
              } else {
                setFilters({ ...filters, maxDistance: f.value });
              }
            }}
            style={[styles.filterBtn, isActive && styles.filterBtnActive]}
          >
            <Text style={[styles.filterBtnText, isActive && styles.filterBtnTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  const renderPharmacyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.pharmacyCard}
      onPress={() => router.push({ pathname: "/PharmacyDetailsScreen", params: { id: item.id } })}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.pharmacyName}>{item.name}</Text>
        <Text style={styles.pharmacyAddress}>{item.address}</Text>
        {item.distance !== undefined && (
          <Text style={styles.pharmacyDistance}>{item.distance} km away</Text>
        )}
      </View>
      <View style={[styles.statusDot, { backgroundColor: isPharmacyOpen(item) ? "#27AE60" : "#FF3B30" }]} />
    </TouchableOpacity>
  );

  const renderEmpty = () => (
  <View style={styles.emptyWrapper}>
    <View style={styles.emptyIllustration}>
      <Ionicons name="location" size={70} color={COLORS.PRIMARY_GREEN} />
    </View>
    <Text style={styles.emptyTitle}>No Pharmacies Nearby</Text>
    <Text style={styles.emptySubtitle}>
      We could not find any pharmacies matching your search.
    </Text>
  </View>
);
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={{ flex: 1 }}
            >
      <View style={{ flex: 1 }}>
      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.canGoBack() ? router.back() : router.replace("/LoginScreen")}
          >
            <Ionicons name="chevron-back" size={28} color={COLORS.TEXT_MAIN} />
          </TouchableOpacity>
          <View style={styles.centeredTitleRow}>
            <Text style={styles.headerTitle}>Find Pharmacy</Text>
            <MaterialCommunityIcons name="hospital-building" size={24} color={COLORS.PRIMARY_GREEN} style={{ marginLeft: 8 }} />
          </View>
          <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push("/ViewRequestsScreen")}>
            <Text style={{ fontSize: 26 }}>🔔</Text>
            {requestCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{requestCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.TEXT_SUB} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search medicine or pharmacy..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={COLORS.TEXT_SUB}
            blurOnSubmit={false}
            returnKeyType="search"
            autoFocus={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color={COLORS.TEXT_SUB} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      {loading ? (
  <ActivityIndicator size="large" color={COLORS.PRIMARY_GREEN} style={{ marginTop: 50 }} />         
) : searchType === "medicine" ? (
  <>
    <FlatList
      ListHeaderComponent={renderFilters}
      ref={flatListRef}
      data={filtered}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="none"
      style={{ flex: 1 }} 
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 100,
      }}
      ListEmptyComponent={renderEmpty}
      renderItem={renderPharmacyItem}
    />
  </>
) : searchType === "pharmacy" ? (
  <View style={{ flex: 1 }}>
    <FlatList
      data={pharmacyStock}
      keyExtractor={(item) => item.id || Math.random().toString()}
      contentContainerStyle={{ paddingTop: 15, paddingBottom: 100 }}
      ListHeaderComponent={() => (
        <View style={{ paddingHorizontal: 20, marginBottom: 15 }}>
          <View style={{ backgroundColor: COLORS.WHITE, borderRadius: 18, padding: 20, elevation: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
              <MaterialCommunityIcons name="hospital-building" size={28} color={COLORS.PRIMARY_GREEN} />
              <Text style={{ fontSize: 20, fontWeight: "800", marginLeft: 10 }}>{selectedPharmacy?.name}</Text>
            </View>
            <Text style={{ color: COLORS.TEXT_SUB }}>{selectedPharmacy?.address}</Text>
            {isPharmacyOpen(selectedPharmacy)
              ? <Text style={{ color: COLORS.PRIMARY_GREEN, fontWeight: "600" }}>Open Now</Text>
              : <Text style={{ color: "#FF3B30", fontWeight: "600" }}>Closed</Text>
            }
          </View>
          <Text style={{ fontSize: 18, fontWeight: "700", marginTop: 20 }}>
            Available Medicines ({pharmacyStock.length})
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.stockItem}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "700" }}>{item.name}</Text>
            <Text style={{ fontSize: 13, color: COLORS.TEXT_SUB }}>DCI: {item.dci || "N/A"}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.emptyWrapper}>
          <Text style={styles.emptyTitle}>No medicines found</Text>
          <Text style={styles.emptySubtitle}>This pharmacy has no medicines in stock.</Text>
        </View>
      }
    />
  </View>
) : (
  <>
    {renderFilters()}
    <FlatList
      ref={flatListRef}
      data={filtered}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 0,
        paddingBottom: 60,
        flexGrow: 1,
      }}
      ListEmptyComponent={renderEmpty}
      renderItem={renderPharmacyItem}
    />
  </>
)}
</View>
      </KeyboardAvoidingView>

      <View style={{
  flexDirection: "row",
  justifyContent: "center",
  gap: 10,
  padding: 10,
  paddingBottom: Platform.OS === "ios" ? 10 : 10,
  bottom: 10,
  backgroundColor: COLORS.BACKGROUND,
  borderTopWidth: 1,
  borderColor: "#eee",
}}>
  
  <TouchableOpacity
    style={styles.mapBtnSolid}
    onPress={() =>
      router.push({
        pathname: "/ViewMapScreen",
        params: { pharmacyIds: JSON.stringify(filtered.map(p => p.id)) }
      })
    }
  >
    <Text style={styles.mapBtnText}>🗺️ View Map</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.floatingBtn}
    onPress={() => router.push("/CreateRequestScreen")}
  >
    <MaterialCommunityIcons name="plus-circle" size={20} color={COLORS.WHITE} />
    <Text style={styles.btnText}>Send Request</Text>
  </TouchableOpacity>

</View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.BACKGROUND },
  headerContainer: {
    backgroundColor: COLORS.WHITE,
    paddingBottom: 20,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    elevation: 5,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Platform.OS === "android" ? 50 : 10,
    paddingHorizontal: 15,
  },
  backButton: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  centeredTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", flex: 1 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: COLORS.TEXT_MAIN },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#F2F2F7",
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 15,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  searchInput: { flex: 1, height: 45, marginLeft: 10, fontSize: 16, color: COLORS.TEXT_MAIN },
  filterBtn: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  filterBtnActive: { backgroundColor: COLORS.PRIMARY_GREEN, borderColor: COLORS.PRIMARY_GREEN },
  filterBtnText: { color: COLORS.TEXT_MAIN, fontWeight: "700", fontSize: 13 },
  filterBtnTextActive: { color: "#fff" },
  pharmacyCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  pharmacyName: { fontSize: 16, fontWeight: "700", color: COLORS.TEXT_MAIN },
  pharmacyAddress: { fontSize: 13, color: COLORS.TEXT_SUB, marginTop: 4 },
  pharmacyDistance: { fontSize: 13, color: COLORS.TEXT_SUB },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  stockItem: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
  },
  emptyWrapper: { flex: 1, alignItems: "center", justifyContent: "flex-start", paddingHorizontal: 40, },
  emptyIllustration: {
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: COLORS.WHITE, alignItems: "center", justifyContent: "center",
    marginBottom: 25, elevation: 4,
  },
  emptyTitle: { fontSize: 22, fontWeight: "bold", color: COLORS.TEXT_MAIN },
  emptySubtitle: { textAlign: "center", color: COLORS.TEXT_SUB, marginTop: 12, fontSize: 15, lineHeight: 22 },
  mapBtnSolid: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingHorizontal: 25, paddingVertical: 15,
    borderRadius: 30, elevation: 5, flexDirection: "row", alignItems: "center",
  },
  mapBtnText: { color: COLORS.WHITE, fontWeight: "700", fontSize: 16 },
  floatingBtn: {
    backgroundColor: COLORS.PRIMARY_GREEN,
    paddingHorizontal: 20, paddingVertical: 15,
    borderRadius: 30, flexDirection: "row", alignItems: "center", justifyContent: "center", elevation: 5,
  },
  btnText: { color: COLORS.WHITE, fontWeight: "700", fontSize: 14, marginLeft: 5 },
  notificationBtn: { position: "relative", right: 0, top: -25, width: 45, height: 45, justifyContent: "center", alignItems: "center" },
  badge: {
    position: "absolute", top: 8, right: 5,
    backgroundColor: "#FFD700", borderRadius: 10, minWidth: 18, height: 18,
    justifyContent: "center", alignItems: "center", paddingHorizontal: 4,
    borderWidth: 1.5, borderColor: "#F8F9FA",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
});