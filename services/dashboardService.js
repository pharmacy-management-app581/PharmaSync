import { db } from "../config/firebase";
import { collection, getDocs } from "firebase/firestore";

export const getDashboardStats = async (pharmacyId) => {
  try {
    const medsSnapshot = await getDocs(collection(db, "medications"));
    let totalMeds = 0;
    let lowStock = 0;
    let expiringSoon = 0;

    const today = new Date();
    const thirtyDaysLater = new Date();
    
    thirtyDaysLater.setDate(today.getDate() + 30);
    medsSnapshot.forEach(doc => {
      const med = doc.data();
      if (med.pharmacyId === pharmacyId) {
        totalMeds++;
        const threshold = med.threshold || 20;
        if (med.quantity <= threshold) lowStock++;
        if (med.expiryDate && med.expiryDate.toDate() <= thirtyDaysLater) {
          expiringSoon++;
        }
      }
    });
    const salesSnapshot = await getDocs(collection(db, "sales"));
    let salesToday = 0;
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    salesSnapshot.forEach(doc => {
      const sale = doc.data();
      if (sale.pharmacyId === pharmacyId && sale.date.toDate() >= startOfDay) {
        salesToday++;
      }
    });
    return {
      success: true,
      stats: { totalMeds, lowStock, salesToday, expiringSoon }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
