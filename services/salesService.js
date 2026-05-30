import { db } from "../config/firebase";
import { collection, addDoc, getDocs, doc, getDoc, runTransaction, query, where, orderBy } from "firebase/firestore";

export async function createSale(saleData) {
  try {
    const saleDoc = await addDoc(collection(db, "sales"), {
      pharmacyId: saleData.pharmacyId,
      items: saleData.items,
      totalAmount: saleData.totalAmount,
      date: new Date(),
    });

    for (const item of saleData.items) {
      const medRef = doc(db, "medications", item.id);
      await runTransaction(db, async (transaction) => {
        const medDoc = await transaction.get(medRef);
        if (!medDoc.exists()) throw new Error("Medicine not found");
        const currentQty = medDoc.data().quantity;
        const newQty = currentQty - item.quantity;
        if (newQty < 0) throw new Error(`Insufficient stock for ${item.name}`);
        transaction.update(medRef, { quantity: newQty });
      });
    }
    return { success: true, saleId: saleDoc.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function getSales(pharmacyId) {
  try {
    const q = query(
      collection(db, "sales"),
      where("pharmacyId", "==", pharmacyId),
      orderBy("date", "desc")
    );
    const snapshot = await getDocs(q);
    const sales = [];
    snapshot.forEach(d => sales.push({ id: d.id, ...d.data() }));
    return { success: true, data: sales };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
export async function generateInvoice(saleId) {
  try {
    const saleDoc = await getDoc(doc(db, "sales", saleId));
    if (!saleDoc.exists()) return { success: false, error: "Sale not found" };
    const sale = saleDoc.data();
    return {
      success: true,
      invoice: { id: saleId, date: sale.date, items: sale.items, total: sale.totalAmount }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
