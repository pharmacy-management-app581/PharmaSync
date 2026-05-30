import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { registerUser } from '../services/authService';

export default function CreateAccountScreen() {
const navigation = useRouter(); 
const [userFName, setUserFName] = useState('');
const [userLName, setUserLName] = useState('');
const [userEmail, setUserEmail] = useState('');
const [userPass, setUserPass] = useState('');
const [userLicense, setUserLicense] = useState('');
const [selectedRole, setSelectedRole] = useState('Patient');
const [alertMsg, setAlertMsg] = useState('');
const [showPassword, setShowPassword] = useState(false);
const handleRegister = async () => {
    if (!userFName.trim() || !userLName.trim() || !userEmail.trim() || !userPass.trim()) {
      setAlertMsg("Please fill in all fields");
      return;
    }
    if (selectedRole === 'Pharmacist' && !userLicense.trim()) {
      setAlertMsg("License Number is required for Pharmacists");
      return;
    }
    setAlertMsg("");
    const result = await registerUser(userEmail, userPass, {
     firstName: userFName,
     lastName: userLName,
     userType: selectedRole.toLowerCase(),
     licenseNumber: userLicense });
if (result.success) {
      if (result.user.userType === "pharmacist") {
        router.replace("/PharmacistDashboard");
      } else {
        router.replace("/PharmacyListScreen");
      }
    } else {
      setAlertMsg(result.error);
    }
    };
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.mainContainer}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentWrapper}>
        <View style={styles.topSection}>
          <Image source={require("../assets/images/logo.jpg")} style={styles.appLogo} resizeMode="contain" />
          <Text style={styles.headerTitle}>Create Account</Text>
        </View>
        <View style={styles.inputArea}>
          <Text style={styles.fieldLabel}>First Name</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="account-outline" size={20} color="#4CAF50" />
            <TextInput 
              style={styles.textInput} 
              placeholder="Enter your first name" 
              value={userFName} 
              onChangeText={setUserFName} 
            />
          </View>
          <Text style={styles.fieldLabel}>Last Name</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="account-details-outline" size={20} color="#4CAF50" />
            <TextInput 
              style={styles.textInput} 
              placeholder="Enter your last name" 
              value={userLName} 
              onChangeText={setUserLName} 
            />
          </View>
          <Text style={styles.fieldLabel}>Email Address</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="email-outline" size={20} color="#4CAF50" />
            <TextInput 
              style={styles.textInput} 
              placeholder="example@gmail.com" 
              value={userEmail} 
              onChangeText={setUserEmail} 
              autoCapitalize="none" 
              keyboardType="email-address" 
            />
          </View>
          <Text style={styles.fieldLabel}>Password</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="lock-outline" size={20} color="#4CAF50" />
            <TextInput 
              style={styles.textInput} 
              placeholder="••••••••" 
              secureTextEntry={!showPassword}
              value={userPass} 
              onChangeText={setUserPass} 
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialCommunityIcons
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.fieldLabel}>I am:</Text>
          <View style={styles.selectionGroup}>
            <TouchableOpacity 
              style={[styles.choiceBtn, selectedRole === 'Patient' && styles.activeChoice]} 
              onPress={() => { setSelectedRole('Patient'); setAlertMsg(""); }}
            >
              <MaterialCommunityIcons 
                name={selectedRole === 'Patient' ? "check-circle" : "circle-outline"} 
                size={22} 
                color={selectedRole === 'Patient' ? "#fff" : "#4CAF50"} 
              />
              <Text style={[styles.choiceText, selectedRole === 'Patient' && styles.activeChoiceText]}>
                Patient
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.choiceBtn, selectedRole === 'Pharmacist' && styles.activeChoice]} 
              onPress={() => { setSelectedRole('Pharmacist'); setAlertMsg(""); }}
            >
              <MaterialCommunityIcons 
                name={selectedRole === 'Pharmacist' ? "check-circle" : "circle-outline"} 
                size={22} 
                color={selectedRole === 'Pharmacist' ? "#fff" : "#4CAF50"} 
              />
              <Text style={[styles.choiceText, selectedRole === 'Pharmacist' && styles.activeChoiceText]}>
                Pharmacist
              </Text>
            </TouchableOpacity>
          </View>
          {selectedRole === 'Pharmacist' && (
            <View>
              <Text style={styles.fieldLabel}>License Number</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons name="card-account-details-outline" size={20} color="#4CAF50" />
                <TextInput 
                  style={styles.textInput} 
                  placeholder="Enter license number" 
                  value={userLicense} 
                  onChangeText={setUserLicense} 
                />
              </View>
            </View>
          )}
          <TouchableOpacity style={styles.submitBtn} onPress={handleRegister}>
            <Text style={styles.submitBtnText}>Sign Up</Text>
          </TouchableOpacity>
          {alertMsg ? <Text style={styles.errorFeedback}>{alertMsg}</Text> : null}
        </View>
        <TouchableOpacity style={styles.bottomLink} onPress={() => navigation.back()}>
          <Text style={styles.bottomLinkText}>
            Already have an account? <Text style={styles.highlightText}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#fff" },
  contentWrapper: { flexGrow: 1, paddingHorizontal: 30, paddingBottom: 40 },
  topSection: { alignItems: 'center', marginTop: 60, marginBottom: 30 },
  appLogo: { width: 100, height: 100, marginBottom: 15 }, 
  headerTitle: { fontSize: 28, fontWeight: "bold", color: "#333", letterSpacing: 0.5 },
  inputArea: { width: "100%" },
  fieldLabel: { fontSize: 15, fontWeight: "700", color: "#444", marginBottom: 10, marginTop: 5, marginLeft: 4 },
  inputContainer: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: "#FDFDFD", borderRadius: 12, 
    paddingHorizontal: 15, marginBottom: 18, borderWidth: 1, borderColor: "#E8E8E8", height: 52
  },
  textInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#333' },
  selectionGroup: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  choiceBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    borderWidth: 1.5, borderColor: "#4CAF50", borderRadius: 10, paddingVertical: 10, width: '47%' 
  },
  activeChoice: { backgroundColor: "#4CAF50" },
  choiceText: { marginLeft: 8, fontSize: 15, fontWeight: "600", color: '#4CAF50' },
  activeChoiceText: { color: "#fff" },
  submitBtn: { 
    backgroundColor: "#4CAF50", height: 55, borderRadius: 15, justifyContent: "center", 
    alignItems: "center", marginTop: 10 
  },
  submitBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  errorFeedback: { color: "#E53935", textAlign: "center", marginTop: 15, fontWeight: "600" },
  bottomLink: { marginTop: 30, alignItems: 'center' },
  bottomLinkText: { color: "#777", fontSize: 14 },
  highlightText: { color: "#4CAF50", fontWeight: "bold", textDecorationLine: 'underline' }
});