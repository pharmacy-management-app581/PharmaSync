import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, setDoc, addDoc, collection, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;
    const userDoc = await getDoc(doc(db, "users", userId));
    const userData = userDoc.data();
    return {success: true, user: userCredential.user, userType: userData.userType };
  } catch (error) {
    if (error.code === "auth/wrong-password") {
      return { success: false, error: "Wrong password" };
    }
    if (error.code === "auth/user-not-found") {
      return { success: false, error: "User not found" };
    }
    return { success: false, error: "Login error" };
  }
};
export const registerUser = async (email, password, userData) => {
  try {
    if (userData.userType === "Pharmacist") {
      if (!userData.licenseNumber) {
        return { success: false, error: "License number is required" };
      }
      const licenseRef = doc(db, "PharmacistLicenses", userData.licenseNumber);
      const licenseSnap = await getDoc(licenseRef);
      if (!licenseSnap.exists()) {
        return { success: false, error: "Invalid license number" };
      }
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userId = userCredential.user.uid;
    const userDocData = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: email,
      userType: userData.userType,
      createdAt: new Date(),
      pharmacyId: userData.userType === "Pharmacist" ? userId : null,
    };
    if (userData.userType === "pharmacist") {
      userDocData.licenseNumber = userData.licenseNumber;
      userDocData.pharmacyId = userId; 
    }
    await setDoc(doc(db, "users", userId), userDocData);
    if (userData.userType === "pharmacist") {
      await addDoc(collection(db, "pharmacies"), {
        ownerId: userId,
        name: userData.pharmacyName || "",
        createdAt: new Date(),
      });
    }
    return { success: true, user: { id: userId, ...userDocData } };
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      return { success: false, error: "Email already in use" };
    }
    if (error.code === "auth/weak-password") {
      return { success: false, error: "Password must be at least 6 characters" };
    }
    console.log("ERROR:", error.code, error.message);
    return { success: false, error: "Registration error, please try again" };
  }
};
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      return { success: false, error: "Email not found" };
    }
    if (error.code === "auth/invalid-email") {
      return { success: false, error: "Invalid email address" };
    }
    return { success: false, error: "Error, please try again" };
  }
};

