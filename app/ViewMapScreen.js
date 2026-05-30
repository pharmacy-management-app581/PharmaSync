import { MaterialIcons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState, useRef } from "react";
import MapView, { Marker } from "react-native-maps";
import { getAllPharmacies, isPharmacyOpen, getPharmaciesByIds } from "../services/pharmacyService";
import { getUserLocation } from "../services/locationService";
import {
Dimensions,
SafeAreaView,
StyleSheet,
Text,
TouchableOpacity,
View, 
Alert, 
} from "react-native";

const { width, height } = Dimensions.get("window");

const COLORS = {
PRIMARY_GREEN: "#27AE60",
WHITE: "#FFFFFF",
TEXT_MAIN: "#1C1C1E",
TEXT_SUB: "#8E8E93",
BG_SOFT: "#F8F9FB",
MAP_BLUE: "#E3F2FD",
};

export default function MapViewScreen() {
const router = useRouter();
const [pharmacies, setPharmacies] = useState([]);
const [userLocation, setUserLocation] = useState(null);
const mapRef = useRef(null);
const { pharmacyIds } = useLocalSearchParams();

useEffect(() => {
  const loadData = async () => {
    const location = await getUserLocation();
    const ids = pharmacyIds ? JSON.parse(pharmacyIds) : null;

    const res = ids 
  ? await getPharmaciesByIds(ids)
  : await getAllPharmacies();

    if (location) setUserLocation(location);

    if (res.success) {
      setPharmacies(res.data);
    }
  };

  loadData();
}, []);

if (!userLocation) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Loading map...</Text>
    </View>
  );
}
return (
<SafeAreaView style={styles.container}>
<View style={styles.header}>
<TouchableOpacity
style={styles.backButton}
onPress={() => {
if (router.canGoBack()) {
router.back();
} else {
router.replace("/PharmacyListScreen");
}
}}
>
<MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT_MAIN} />
<Text style={styles.backText}>Back</Text>
</TouchableOpacity>

<TouchableOpacity 
style={styles.filterButton} 
onPress={() => Alert.alert("Filters", "Filter by: Open Now, 24/7, or Duty Pharmacy")}
>
<MaterialIcons name="filter-list" size={20} color={COLORS.WHITE} />
<Text style={styles.filterText}>Filters</Text>
</TouchableOpacity>
</View>

<View style={styles.mapContainer}>
{userLocation && (
  <MapView
    ref={mapRef}
    style={{ flex: 1 }}
    initialRegion={{
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }}
    showsUserLocation
  >
<Marker
  coordinate={userLocation}
  title="You"
  pinColor="blue"
/>
{pharmacies.map((pharmacy) => {
    if (!pharmacy.location) return null;
    return (
  <Marker
    key={pharmacy.id}
    coordinate={{
      latitude: pharmacy.location.latitude,
      longitude: pharmacy.location.longitude,
    }}
    title={pharmacy.name}
    description={pharmacy.address}
    pinColor={isPharmacyOpen(pharmacy) ? "green" : "red"}
    onPress={() => router.push({pathname: "/PharmacyDetailsScreen", params: { id: pharmacy.id },
    })
    }
  />
);
})}
</MapView>
)}
</View>
<View style={styles.bottomPanel}>
<View style={styles.locationCard}>
<View style={styles.locationIconBox}>
<MaterialIcons
name="my-location"
size={24}
color={COLORS.PRIMARY_GREEN}
/>
</View>
<View style={styles.locationInfo}>
<Text style={styles.locationTitle}>My Location</Text>
<Text style={styles.locationAddress} numberOfLines={1}>
Main Street, Zone 04, Algeria
</Text>
</View>

<TouchableOpacity 
style={styles.gpsButton}
onPress={() => {
  if (userLocation) {
    mapRef.current.animateToRegion({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  }
}}>
<MaterialIcons name="gps-fixed" size={20} color={COLORS.WHITE} />
</TouchableOpacity>
</View>
</View>
</SafeAreaView>
);
}

const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: COLORS.BG_SOFT },
header: {
flexDirection: "row",
alignItems: "center",
justifyContent: "space-between",
paddingHorizontal: 20,
paddingVertical: 15,
backgroundColor: COLORS.WHITE,
zIndex: 10,
elevation: 4,
},
backButton: { flexDirection: "row", alignItems: "center" },
backText: {
fontSize: 16,
fontWeight: "600",
marginLeft: 5,
color: COLORS.TEXT_MAIN,
},
filterButton: {
flexDirection: "row",
backgroundColor: COLORS.PRIMARY_GREEN,
paddingHorizontal: 15,
paddingVertical: 8,
borderRadius: 20,
alignItems: "center",
},
filterText: { color: COLORS.WHITE, fontWeight: "600", marginLeft: 5 },
mapContainer: { flex: 1 },
placeholderMap: {
flex: 1,
backgroundColor: COLORS.MAP_BLUE,
alignItems: "center",
justifyContent: "center",
},
pin: { position: "absolute", alignItems: "center" },
pinLabel: {
fontSize: 12,
fontWeight: "700",
color: COLORS.TEXT_MAIN,
backgroundColor: "rgba(255,255,255,0.8)",
paddingHorizontal: 4,
borderRadius: 5,
marginTop: -5,
},
bottomPanel: {
position: "absolute",
bottom: 20,
left: 20,
right: 20,
},
locationCard: {
flexDirection: "row",
backgroundColor: COLORS.WHITE,
borderRadius: 20,
padding: 15,
alignItems: "center",
elevation: 5,
shadowColor: "#000",
shadowOpacity: 0.1,
shadowRadius: 10,
},
locationIconBox: {
width: 45,
height: 45,
borderRadius: 12,
backgroundColor: "#E8F5E9",
alignItems: "center",
justifyContent: "center",
},
locationInfo: { flex: 1, marginLeft: 15 },
locationTitle: { fontSize: 14, fontWeight: "700", color: COLORS.TEXT_MAIN },
locationAddress: { fontSize: 12, color: COLORS.TEXT_SUB, marginTop: 2 },
gpsButton: {
width: 40,
height: 40,
borderRadius: 20,
backgroundColor: COLORS.PRIMARY_GREEN,
alignItems: "center",
justifyContent: "center",
marginLeft: 10,
},
});
