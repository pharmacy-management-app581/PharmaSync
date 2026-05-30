import { getPharmacyIdsByMedicine } from "./medicineService";
import { getPharmaciesByIds, getAllPharmacies } from "./pharmacyService";
import { getDocs, collection, query, where } from "firebase/firestore";
import { db } from "../config/firebase";

export async function searchPharmaciesByMedicine(medicineName) {
  const res1 = await getPharmacyIdsByMedicine(medicineName);
  if (!res1.success) return res1;
  const res2 = await getPharmaciesByIds(res1.data);
  return res2;
}
export async function searchPharmacyByName(queryText) {
  try {
    const res = await getAllPharmacies();
    if (!res.success) return res;
    const matching = res.data.filter((p) =>
      p.name?.toLowerCase().includes(queryText.toLowerCase())
    );
    if (matching.length === 0) {
      return { success: true, data: [], type: "pharmacy", stock: null };
    }
    const pharmacy = matching[0];
    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", pharmacy.id)
    );
    const snapshot = await getDocs(q);
    const medicines = [];
    snapshot.forEach(d => medicines.push({ id: d.id, ...d.data() }));
    return {
      success: true,
      data: matching,
      type: "pharmacy",
      stock: medicines,
      selectedPharmacy: pharmacy,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function smartSearch(queryText) {
  if (!queryText?.trim()) return { success: true, data: [], type: null };
  const pharmacyRes = await searchPharmacyByName(queryText);
  if (pharmacyRes.success && pharmacyRes.stock?.length > 0) {
    return pharmacyRes;
  }
  const medRes = await searchPharmaciesByMedicine(queryText);
  if (medRes.success && medRes.data?.length > 0) {
    return { ...medRes, type: "medicine" };
  }
  return { success: true, data: [], type: null };
}