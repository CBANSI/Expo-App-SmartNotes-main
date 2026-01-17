import { supabase } from "@/services/supabase";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { validateLoginInput } from "@/utils/validation";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  StyleSheet,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const screenHeight = Dimensions.get("window").height;
  const lineCount = Math.floor(screenHeight / 26);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, []);

  const pressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleSignUp = async () => {
    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      validateLoginInput(email, password);

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        setError(signUpError.message);
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Error
        );
      } else {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
        Alert.alert(
          "Success",
          "Account created! Please check your email to confirm."
        );
        router.replace("/(auth)/SignIn/signin");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      await Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Error
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0F172A" }}>
      {/* Subtle notebook lines */}
      <View style={StyleSheet.absoluteFillObject}>
        {Array.from({ length: lineCount }).map((_, i) => (
          <View key={i} style={styles.line} />
        ))}
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.container}>
              <View style={styles.card}>
                {/* Header */}
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>
                  Sign up to start organizing your notes
                </Text>

                {/* Error */}
                {error ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* Email */}
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  editable={!loading}
                  onChangeText={setEmail}
                />

                {/* Password */}
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Create a password"
                  placeholderTextColor="#64748B"
                  secureTextEntry
                  autoCapitalize="none"
                  value={password}
                  editable={!loading}
                  onChangeText={setPassword}
                />

                {/* Confirm Password */}
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="#64748B"
                  secureTextEntry
                  autoCapitalize="none"
                  value={confirmPassword}
                  editable={!loading}
                  onChangeText={setConfirmPassword}
                />

                {/* Button */}
                <Animated.View
                  style={{ transform: [{ scale: scaleAnim }] }}
                >
                  <TouchableOpacity
                    style={[
                      styles.button,
                      loading && { opacity: 0.6 },
                    ]}
                    onPress={handleSignUp}
                    onPressIn={pressIn}
                    onPressOut={pressOut}
                    disabled={loading}
                    activeOpacity={0.9}
                  >
                    {loading ? (
                      <ActivityIndicator color="#020617" />
                    ) : (
                      <Text style={styles.buttonText}>Sign Up</Text>
                    )}
                  </TouchableOpacity>
                </Animated.View>

                {/* Footer */}
                <View style={styles.footer}>
                  <Text style={styles.footerText}>
                    Already have an account?
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.back()}
                    disabled={loading}
                  >
                    <Text style={styles.footerLink}> Sign In</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  line: {
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(255,255,255,0.04)",
    height: 26,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#020617",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1E293B",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    textAlign: "center",
    color: "#F8FAFC",
    marginBottom: 6,
  },
  subtitle: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 15,
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    color: "#94A3B8",
    marginBottom: 6,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1E293B",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
    color: "#F8FAFC",
  },
  button: {
    backgroundColor: "#FACC15",
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#FACC15",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#020617",
    letterSpacing: 0.5,
  },
  errorBox: {
    backgroundColor: "#3F1D1D",
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#FCA5A5",
    fontSize: 14,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  footerText: {
    color: "#94A3B8",
    fontSize: 14,
  },
  footerLink: {
    color: "#FACC15",
    fontWeight: "600",
    fontSize: 14,
  },
});
