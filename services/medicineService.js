import { db } from "../config/firebase";
import { collection, addDoc, updateDoc, deleteDoc, getDocs, doc, query, where } from "firebase/firestore";

export const addMedicine = async (data) => {
  try {
    if (!data.name || !data.price || !data.pharmacyId) {
      return { success: false, error: "Missing required fields" };
    }
    const docRef = await addDoc(collection(db, "medications"), {
      pharmacyId: data.pharmacyId,
      name: data.name,
      dci: data.dci || "",
      price: Number(data.price),
      quantity: Number(data.quantity) || 0,
      expiryDate: data.expiryDate || null,
      threshold: 20,
      createdAt: new Date()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.log("Add medicine error:", error);
    return { success: false, error: error.message };
  }
};
export const getMedications = async (pharmacyId) => {
  try {
    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", pharmacyId)
    );
    const snapshot = await getDocs(q);
    const medications = [];
    snapshot.forEach((d) => {
      medications.push({
        id: d.id,
        ...d.data()
      });
    });
    return medications;
  } catch (error) {
    console.log("Get medications error:", error);
    return [];
  }
};
export const searchMedications = async (pharmacyId, searchQuery) => {
  const meds = await getMedications(pharmacyId);
  const filtered = meds.filter((med) =>
    med.name &&
    med.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return filtered;
};
export const addMedication = async (data) => {
  try {
    await addDoc(collection(db, "medications"), {
      ...data,
      createdAt: new Date()
    });
    return true;
  } catch (error) {
    console.log("Add medication error:", error);
    return false;
  }
};
export const updateMedication = async (id, data) => {
  try {
    await updateDoc(
      doc(db, "medications", id),
      {
        ...data,
        updatedAt: new Date()
      }
    );
    return true;
  } catch (error) {
    console.log("Update medication error:", error);
    return false;
  }
};
export const deleteMedication = async (id) => {
  try {
    await deleteDoc(
      doc(db, "medications", id)
    );
    return true;
  } catch (error) {
    console.log("Delete medication error:", error);
    return false;
  }
};
export async function getPharmacyIdsByMedicine(medicineName) {
  try {
    const snapshot = await getDocs(collection(db, "medications"));

    const pharmacyIds = [];

    snapshot.forEach((doc) => {
      const data = doc.data();

      const dbName = data.name?.trim().toLowerCase();
      const inputName = medicineName.trim().toLowerCase();

      if (dbName.includes(inputName)) {
        pharmacyIds.push(data.pharmacyId);
      }
    });

    return { success: true, data: pharmacyIds };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
