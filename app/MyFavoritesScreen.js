import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { getFavorites, getPharmacyById, removeFromFavorites } from "../services/pharmacyService";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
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
  HEART_RED: "#E74C3C",
};

export default function MyFavorites() {
  const router = useRouter();
  const [favoritePharmacies, setFavoritePharmacies] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  loadFavorites();
}, []);

  const loadFavorites = async () => {
  const userId = auth.currentUser?.uid;
  const favResult = await getFavorites(userId);
  if (favResult.success && favResult.data.length > 0) {
    const pharmacies = await Promise.all(
      favResult.data.map(async (id) => {
        const res = await getPharmacyById(id);
        return res.success ? res.data : null;
      })
    );
    setFavoritePharmacies(pharmacies.filter(p => p !== null));
  }
  setLoading(false);
};
  const handleRemove = async (pharmacyId) => {
  Alert.alert("Remove", "Remove from favorites?", [
    { text: "Cancel", style: "cancel" },
    {
      text: "Remove", style: "destructive",
      onPress: async () => {
        const userId = auth.currentUser?.uid;
        await removeFromFavorites(userId, pharmacyId);
        setFavoritePharmacies(prev => prev.filter(p => p.id !== pharmacyId));
      }
    }
  ]);
};

  const renderPharmacyItem = ({ item }) => (
    <TouchableOpacity
      style={styles.pharmacyCard}
      onPress={() => router.push({ pathname: "/PharmacyDetailsScreen", params: { id: item.id } })} 
    >
      <View style={styles.imagePlaceholder}>
        <MaterialCommunityIcons
          name="store"
          size={40}
          color={COLORS.PRIMARY_GREEN}
        />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.pharmacyName}>{item.name}</Text>
        <Text style={styles.addressText}>{item.address}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="location-outline" size={16} color={COLORS.PRIMARY_GREEN} />
          <Text style={styles.ratingText}>{item.distance ? '${item.distance} km' : ""}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item.id)}>
        <Ionicons name="heart" size={24} color={COLORS.HEART_RED} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Favorites</Text>
        <View style={{ width: 40 }} />
      </View>
    {loading ? (
      <ActivityIndicator size="large" color={COLORS.PRIMARY_GREEN} style={{ marginTop: 50}} />
    ) : (
      <FlatList
        data={favoritePharmacies}
        renderItem={renderPharmacyItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={80} color={COLORS.BORDER} />
            <Text style={styles.emptyText}>No favorite pharmacies yet.</Text>
          </View>
        }
      />
      )}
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
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: { color: COLORS.WHITE, fontSize: 20, fontWeight: "bold" },
  backBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 12,
  },
  listContent: { padding: 20 },
  pharmacyCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 15,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    elevation: 3,
  },
  imagePlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.LIGHT_GREEN,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: { flex: 1, marginLeft: 15 },
  pharmacyName: { fontSize: 16, fontWeight: "bold", color: COLORS.TEXT_DARK },
  addressText: { fontSize: 13, color: COLORS.TEXT_LIGHT, marginVertical: 3 },
  ratingRow: { flexDirection: "row", alignItems: "center" },
  ratingText: { fontSize: 14, fontWeight: "bold", marginLeft: 5 },
  removeBtn: { padding: 5 },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: {
    marginTop: 20,
    color: COLORS.TEXT_LIGHT,
    fontSize: 16,
    fontStyle: "italic",
  },
});