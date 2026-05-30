import { db } from "../config/firebase";
import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { searchNearbyPharmacies } from "./pharmacyService";

export async function createRequest(requestData) {
  try {
    const requestDoc = await addDoc(collection(db, "requests"), {
      patientId: requestData.patientId,
      medicationName: requestData.medicationName,
      quantity: requestData.quantity,
      notes: requestData.notes || "",
      location: requestData.location,
      radius: requestData.radius,
      sendTo: requestData.sendTo || "all", 
      pharmacyId: requestData.pharmacyId || null, 
      status: "pending",
      createdAt: new Date(),
      responses: [],
    });
    let pharmacies = [];
    if (requestData.sendTo === "all") {
      const result = await searchNearbyPharmacies(
        requestData.location,
        requestData.radius
      );
      if (result.success) {
        pharmacies = result.data;
      }
    }
    if (requestData.sendTo === "specific" && requestData.pharmacyId) {
      pharmacies = [{ id: requestData.pharmacyId }];
    }
    return {
      success: true,
      requestId: requestDoc.id,
      pharmaciesNotified: pharmacies.length,
    };
  } catch (error) {
    console.log("Create request error:", error);
    return { success: false, error: error.message };
  }
}
export async function getPatientRequests(patientId) {
  try {
    const q = query(
      collection(db, "requests"),
      where("patientId", "==", patientId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const requests = [];
    snapshot.forEach((d) => {
      requests.push({ id: d.id, ...d.data() });
    });
    return { success: true, data: requests };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function cancelRequest(requestId) {
  try {
    await updateDoc(doc(db, "requests", requestId), {
      status: "cancelled",
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getRequestResponses(requestId) {
  try {
    const requestDoc = await getDoc(doc(db, "requests", requestId));
    if (!requestDoc.exists()) return { success: false, error: "Not found" };
    const responses = requestDoc.data().responses || [];
    const detailed = await Promise.all(
      responses.map(async (response) => {
        const pharmacyDoc = await getDoc(doc(db, "pharmacies", response.pharmacyId));
        return { ...response, pharmacy: pharmacyDoc.exists() ? pharmacyDoc.data() : null };
      })
    );
    return { success: true, data: detailed };
  } catch (error) {
    return { success: false, error: error.message };
  }
  }
export async function acceptResponse(requestId, responseId) {
  try {
    await updateDoc(doc(db, "requests", requestId), {
      status: "accepted",
      acceptedResponseId: responseId,
      acceptedAt: new Date(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
  }

export function listenToRequests(patientId, callback) {
  const q = query(
    collection(db, "requests"),
    where("patientId", "==", patientId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const requests = [];
    snapshot.forEach(d => requests.push({ id: d.id, ...d.data() }));
    callback(requests);
  });
}

export function listenToPharmacyRequests(pharmacyId, callback) {
  const q = query(
    collection(db, "requests"),
    where("status", "==", "pending"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const requests = [];
    snapshot.forEach(d => requests.push({ id: d.id, ...d.data() }));
    callback(requests);
  });
}
export async function respondToRequest(requestId, pharmacyId, offerData) {
  try {
    const requestDoc = await getDoc(doc(db, "requests", requestId));
    if (!requestDoc.exists()) return { success: false, error: "Not found" };
    
    const responses = requestDoc.data().responses || [];
    responses.push({
      id: Date.now().toString(),
      pharmacyId,
      price: offerData.price,
      quantity: offerData.quantity,
      notes: offerData.notes || "",
      respondedAt: new Date(),
    });
    await updateDoc(doc(db, "requests", requestId), {
      responses,
      status: "answered",
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export function listenToRequestCount(callback, role, userId) {
  let q;
  if (role === "pharmacist") {
    q = query(
      collection(db, "requests"),
      where("status", "==", "pending")
    );
  } else {
    q = query(
      collection(db, "requests"),
      where("patientId", "==", userId),
      where("status", "==", "answered")
    );
  }
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.size);
  });
}