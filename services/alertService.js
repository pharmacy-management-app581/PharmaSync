import { db } from "../config/firebase";
import { collection, query, where, orderBy, getDocs, doc, updateDoc, onSnapshot, addDoc } from "firebase/firestore";

export async function getAlerts(pharmacyId) {
  try {
    const q = query(
      collection(db, "alerts"),
      where("pharmacyId", "==", pharmacyId),
      where("isRead", "==", false),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const alerts = [];
    snapshot.forEach(d => alerts.push({ id: d.id, ...d.data() }));
    return { success: true, data: alerts };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function dismissAlert(alertId) {
  try {
    await updateDoc(doc(db, "alerts", alertId), {
      isRead: true,
      dismissedAt: new Date(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export function listenToAlerts(pharmacyId, callback) {
  const q = query(
    collection(db, "alerts"),
    where("pharmacyId", "==", pharmacyId),
    where("isRead", "==", false),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const alerts = [];
    snapshot.forEach(d => alerts.push({ id: d.id, ...d.data() }));
    callback(alerts);
  });
}
export async function checkExpiryDates(pharmacyId) {
  try {
    const today = new Date();
    const in30Days = new Date();
    in30Days.setDate(today.getDate() + 30);

    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", pharmacyId)
    );

    const snapshot = await getDocs(q);
    const meds = [];
    snapshot.forEach(d => meds.push({ id: d.id, ...d.data() }));

    for (const med of meds) {
      if (!med.expiryDate) continue;
      const expiry = new Date(med.expiryDate);
      if (expiry > in30Days) continue;

      const alertQuery = query(
        collection(db, "alerts"),
        where("pharmacyId", "==", pharmacyId),
        where("medicationId", "==", med.id),
        where("type", "==", "expiry"),
        where("isRead", "==", false)
      );
      const existing = await getDocs(alertQuery);
      if (!existing.empty) continue;

      await addDoc(collection(db, "alerts"), {
        pharmacyId: pharmacyId,
        type: "expiry",
        medicationId: med.id,
        message: `Expiring soon: ${med.name} — expires ${med.expiryDate}`,
        severity: expiry <= today ? "high" : "medium",
        isRead: false,
        createdAt: new Date(),
      });
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function checkStockLevels(pharmacyId) {
  console.log("checkStockLevels pharmacyId:", pharmacyId);
  try {
    const q = query(
      collection(db, "medications"),
      where("pharmacyId", "==", pharmacyId)
    );

    const snapshot = await getDocs(q);
    const meds = [];
    snapshot.forEach(d => meds.push({ id: d.id, ...d.data() }));

    for (const med of meds) {
      if (med.quantity <= 20) {
        const alertQuery = query(
          collection(db, "alerts"),
          where("pharmacyId", "==", pharmacyId),
          where("medicationId", "==", med.id),
          where("type", "==", "stock"),
          where("isRead", "==", false)
        );
        const existing = await getDocs(alertQuery);
        if (!existing.empty) {
          const existingDoc = existing.docs[0];
          await updateDoc(doc(db, "alerts", existingDoc.id), {
            message: `Low stock: ${med.name} — only ${med.quantity} left`,
            severity: med.quantity === 0 ? "high" : "medium",
            createdAt: new Date(),
          });
          continue;
        }
        const docRef = await addDoc(collection(db, "alerts"), {
          pharmacyId: pharmacyId,
          type: "stock",
          medicationId: med.id,
          message: `Low stock: ${med.name} — only ${med.quantity} left`,
          severity: med.quantity === 0 ? "high" : "medium",
          isRead: false,
          createdAt: new Date(),
        });
        console.log("Alert created:", docRef.id);
      }
    }
    return { success: true };
  } catch (error) {
    console.log("checkStockLevels error:", error.message);
    return { success: false, error: error.message };
  }
}
