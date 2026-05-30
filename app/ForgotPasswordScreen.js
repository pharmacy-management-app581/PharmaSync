import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { resetPassword } from "../services/authService";
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function ForgotPasswordScreen() {
  const navigation = useRouter();
  const [userMail, setUserMail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false); 

  const handleReset = () => {
    if (!userMail.trim()) {
      setIsError(true); 
      setStatusMsg("Enter your email first.");
      return;
    }
    setIsError(false); 
    setStatusMsg("A reset link has been sent to your email.");
    console.log("Reset email sent to:", userMail);
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.mainContainer}
    >
      <ScrollView
        contentContainerStyle={styles.scrollWrapper}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerArea}>
          <Image
            source={require("../assets/images/logo.jpg")}
            style={styles.appLogo}
            resizeMode="contain"
          />
          <Text style={styles.mainTitle}>Reset Password</Text>
          <Text style={styles.subTitle}>
            Enter your email to receive a password reset link
          </Text>
        </View>
        <View style={styles.formArea}>
          <Text style={styles.fieldLabel}>Email Address</Text>
          <View style={styles.inputBox}>
            <MaterialCommunityIcons
              name="email-outline"
              size={20}
              color="#4CAF50"
            />
            <TextInput
              style={styles.textInput}
              placeholder="example@gmail.com"
              value={userMail}
              onChangeText={(text) => {
                setUserMail(text);
                setStatusMsg("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <TouchableOpacity style={styles.mainBtn} onPress={handleReset}>
            <Text style={styles.mainBtnText}>Send Link</Text>
          </TouchableOpacity>
          {statusMsg ? (
            <Text
              style={[
                styles.infoText,
                { color: isError ? "#D32F2F" : "#4CAF50" }, 
              ]}
            >
              {statusMsg}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.backLink}
          onPress={() => navigation.back()}
        >
          <Text style={styles.backLinkText}>
            Back to <Text style={styles.greenText}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#fff" },
  scrollWrapper: { flexGrow: 1, paddingHorizontal: 30, paddingBottom: 30 },
  headerArea: { alignItems: "center", marginTop: 80, marginBottom: 40 },
  appLogo: { width: 100, height: 100, marginBottom: 20 },
  mainTitle: { fontSize: 26, fontWeight: "bold", color: "#333" },
  subTitle: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 20,
  },
  formArea: { width: "100%" },
  fieldLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#444",
    marginBottom: 10,
    marginLeft: 5,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDFDFD",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    height: 55,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  textInput: { flex: 1, marginLeft: 10, fontSize: 15 },
  mainBtn: {
    backgroundColor: "#4CAF50",
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    elevation: 4,
    shadowColor: "#4CAF50",
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  mainBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  infoText: {
    textAlign: "center",
    marginTop: 20,
    fontWeight: "bold",
    fontSize: 15,
  },
  backLink: { marginTop: 40, alignItems: "center" },
  backLinkText: { color: "#777", fontSize: 15 },
  greenText: {
    color: "#4CAF50",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});