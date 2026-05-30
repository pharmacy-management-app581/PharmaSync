import { loginUser } from "../services/authService";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setLoading(true);

  const result = await loginUser(email, password);
    setLoading(false);
    if (result.success) {
      if (result.userType === "admin") {
        router.replace("/AddPharmacyScreen");
      } else if (result.userType === "pharmacist") {
        router.replace("/PharmacistDashboard");
      } else {
        router.replace("/PharmacyListScreen");
      }
    } else {
      setError(result.error);
    }
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Image
              source={require("../assets/images/logo.jpg")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>
            Pharma<Text style={styles.greenText}>Sync</Text>
          </Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <View
            style={[styles.inputField, error && !email && styles.errorBorder]}
          >
            <MaterialCommunityIcons
              name="email-outline"
              size={20}
              color="#4CAF50"
            />
            <TextInput
              style={styles.input}
              placeholder="example@gmail.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setError("");
              }}
              autoCapitalize="none"
            />
          </View>
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <View
            style={[
              styles.inputField,
              error && !password && styles.errorBorder,
            ]}
          >
            <MaterialCommunityIcons
              name="lock-outline"
              size={20}
              color="#4CAF50"
            />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialCommunityIcons
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={{ alignSelf: "flex-start", marginBottom:10 }} onPress={() => router.push("/ForgotPasswordScreen")}>
          <Text style={{ color: "#777", fontSize: 13 }}>Forgot your password ?</Text>
        </TouchableOpacity>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.loginBtnText}>Sign In</Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color="#fff"
              />
            </>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.footer} onPress={() => router.push("RegisterScreen")}>
          <Text style={styles.footerText}>
            Don{"'"}t have an account?{"  "}
            <Text style={styles.signUpText}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { padding: 30, justifyContent: "center", flexGrow: 1 },
  header: { alignItems: "center", marginBottom: 35 },
  logoBox: {
    width: 100,
    height: 100,
    backgroundColor: "#f0f9f1",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logo: { width: "85%", height: "85%" },
  title: { fontSize: 28, fontWeight: "800", color: "#1A1A1A" },
  greenText: { color: "#4CAF50" }, // اللون الأخضر الخاص بكلمة Now
  subtitle: { color: "#999", marginTop: 5, fontSize: 15 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#444" },
  inputField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: "#eee",
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: "#333" },
  errorBorder: { borderColor: "#FF5252" },
  errorText: {
    color: "#FF5252",
    textAlign: "center",
    marginBottom: 15,
    fontWeight: "500",
  },
  loginBtn: {
    backgroundColor: "#4CAF50",
    height: 55,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    elevation: 3,
  },
  loginBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 5,
  },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 30,
  },
  line: { flex: 1, height: 1, backgroundColor: "#eee" },
  orText: {
    marginHorizontal: 10,
    color: "#bbb",
    fontWeight: "bold",
    fontSize: 12,
  },
  socialRow: { flexDirection: "row", justifyContent: "center", gap: 20 },
  socialIcon: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: "#f9f9f9",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
  },
  footer: { alignItems: "center", marginTop: 50 },
  footerText: { color: "#777", fontSize: 15 },
  signUpText: { color: "#4CAF50", fontWeight: "bold" },
});