import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Text, TouchableOpacity, View, Dimensions, Animated, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function intro() {
  const router = useRouter();
  const screenHeight = Dimensions.get('window').height;
  const lineCount = Math.floor(screenHeight / 24);

  // Animated opacity for smooth transition
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);

  const fadeIn = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  const fadeOut = (callback: () => void) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start(() => callback());
  };

  // Trigger fade-in on mount
  useEffect(() => {
    fadeIn();
  }, []);

  // Handle simulated refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fadeOut(() => {
      // simulate refresh delay
      setTimeout(() => {
        fadeIn();
        setRefreshing(false);
      }, 300);
    });
  };

  return (
    <SafeAreaView className="flex-1 justify-center items-center" style={{ backgroundColor: '#FFF9C4' }}>

      {/* Lined Paper Background */}
      <View style={StyleSheet.absoluteFillObject}>
        {Array.from({ length: lineCount }).map((_, index) => (
          <View key={index} style={styles.line} />
        ))}
      </View>

      {/* Animated Content */}
      <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
        <View className="w-full px-8">

          {/* App Logo / Title */}
          <Text style={styles.title}>SmartNotes</Text>
          <Text style={styles.subtitle}>Please sign in or sign up to continue</Text>

          {/* Sign In */}
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push("./(auth)/SignIn/signin")}
            activeOpacity={0.8}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>

          {/* Sign Up */}
          <TouchableOpacity
            style={styles.signUpBtn}
            onPress={() => router.push("./(auth)/SignUp/signup")}
            activeOpacity={0.8}
          >
            <Text style={styles.signUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  line: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#FFEB3B80', // faint yellow
    width: '100%',
    height: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#212121',
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    color: '#424242',
    marginBottom: 24,
  },
  signInBtn: {
    backgroundColor: '#FBC02D',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  signInText: {
    textAlign: 'center',
    color: '#212121',
    fontWeight: '600',
    fontSize: 16,
  },
  signUpBtn: {
    backgroundColor: '#FFECB3',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  signUpText: {
    textAlign: 'center',
    color: '#212121',
    fontWeight: '600',
    fontSize: 16,
  },
});
