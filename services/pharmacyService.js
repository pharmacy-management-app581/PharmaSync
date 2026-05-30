import { db } from "../config/firebase";
import { collection, getDocs, doc, updateDoc, getDoc, arrayUnion, arrayRemove, addDoc } from "firebase/firestore";

const toRad = (degrees) => degrees * (Math.PI / 180);

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
export async function searchNearbyPharmacies(userLocation, radiusKm = 5) {
  try {
    const snapshot = await getDocs(collection(db, "pharmacies"));
    const pharmacies = [];
    snapshot.forEach(d => {
      const pharmacy = d.data();
      if (pharmacy.location) {
        const distance = calculateDistance(
          userLocation.latitude, userLocation.longitude,
          pharmacy.location.latitude, pharmacy.location.longitude
        );
        if (distance <= radiusKm) {
          pharmacies.push({ id: d.id, ...pharmacy, distance: parseFloat(distance.toFixed(1)) });
        }
      }
    });
    pharmacies.sort((a, b) => a.distance - b.distance);
    return { success: true, data: pharmacies };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export function isPharmacyOpen(pharmacy) {
  if (!pharmacy.openingHours) return false;
  const now = new Date();
  const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const day = days[now.getDay()];
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const hours = pharmacy.openingHours[day];
  if (!hours || hours.closed) return false;
  const [openHour, openMin] = hours.open.split(":").map(Number);
  const [closeHour, closeMin] = hours.close.split(":").map(Number);
  return currentTime >= openHour * 60 + openMin && currentTime <= closeHour * 60 + closeMin;
}
export function filterPharmacies(pharmacies, filters) {
  let filtered = [...pharmacies];
  if (filters.openOnly) filtered = filtered.filter(p => isPharmacyOpen(p));
  if (filters.maxDistance) filtered = filtered.filter(p => p.distance <= filters.maxDistance);
  return filtered;
}
export async function addToFavorites(userId, pharmacyId) {
  try {
    await updateDoc(doc(db, "users", userId), {
      favorites: arrayUnion(pharmacyId)
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function removeFromFavorites(userId, pharmacyId) {
  try {
    await updateDoc(doc(db, "users", userId), {
      favorites: arrayRemove(pharmacyId)
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getFavorites(userId) {
  try {
    const userDoc = await getDoc(doc(db, "users", userId));
    return { success: true, data: userDoc.data()?.favorites || [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getPharmacyById(pharmacyId) {
  try {
    const d = await getDoc(doc(db, "pharmacies", pharmacyId));
    if (!d.exists()) return { success: false, error: "Not found" };
    return { success: true, data: { id: d.id, ...d.data() } };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getAllPharmacies() {
  try {
    const snapshot = await getDocs(collection(db, "pharmacies"));
    const pharmacies = [];

    snapshot.forEach((d) => {
      pharmacies.push({
        id: d.id,
        ...d.data(),
      });
    });

    return { success: true, data: pharmacies };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getPharmaciesByIds(ids) {
  try {
    const snapshot = await getDocs(collection(db, "pharmacies"));

    const result = [];

    snapshot.forEach((doc) => {
      if (ids.includes(doc.id)) {
        result.push({ id: doc.id, ...doc.data() });
      }
    });

    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function addPharmacy(data) {
  try {
    const docRef = await addDoc(collection(db, "pharmacies"), {
      name: data.name,
      address: data.address,
      phone: data.phone,
      openingHours: data.openingHours,
      ownerId: data.ownerId,
      createdAt: new Date(),
    });
    await updateDoc(doc(db, "users", data.ownerId), {
      pharmacyId: docRef.id,
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
