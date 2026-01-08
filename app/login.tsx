// app/login.tsx - COMPLETE FIXED VERSION
import { userDB } from "@/database/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { authAPI, networkUtils } from "../services/api";

const { width, height } = Dimensions.get("window");

// ========== SUCCESS MODAL COMPONENT ==========
interface SuccessModalProps {
  visible: boolean;
  message: string;
  subMessage: string;
  onAnimationComplete: () => void;
}

const SuccessModal = ({
  visible,
  message,
  subMessage,
  onAnimationComplete,
}: SuccessModalProps) => {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);
      progressAnim.setValue(0);
      checkmarkScale.setValue(0);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.sequence([
        Animated.delay(300),
        Animated.spring(checkmarkScale, {
          toValue: 1,
          tension: 100,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();

      setTimeout(() => {
        onAnimationComplete();
      }, 2000);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={{
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}>
        <Animated.View style={[{
          backgroundColor: "#ffffff",
          borderRadius: 24,
          padding: 32,
          width: "90%",
          maxWidth: 400,
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#f3f4f6",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.2,
          shadowRadius: 20,
          elevation: 10,
        }, {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        }]}>
          <View style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: "#f0fdf4",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 24,
          }}>
            <Animated.View style={{ transform: [{ scale: checkmarkScale }] }}>
              <View style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: "#10b981",
                justifyContent: "center",
                alignItems: "center",
              }}>
                <Text style={{ color: "#ffffff", fontSize: 32, fontWeight: "bold" }}>✓</Text>
              </View>
            </Animated.View>
          </View>

          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <Text style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 12,
              textAlign: "center",
            }}>
              {message}
            </Text>
            <Text style={{
              fontSize: 16,
              color: "#6b7280",
              textAlign: "center",
              lineHeight: 24,
            }}>
              {subMessage}
            </Text>
          </View>

          <View style={{ width: "100%", alignItems: "center" }}>
            <View style={{
              width: 192,
              height: 6,
              backgroundColor: "#e5e7eb",
              borderRadius: 3,
              overflow: "hidden",
              marginBottom: 8,
            }}>
              <Animated.View style={[{
                height: "100%",
                backgroundColor: "#10b981",
                borderRadius: 3,
              }, {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
              }]} />
            </View>
            <Text style={{ fontSize: 14, color: "#6b7280" }}>Redirecting to Home...</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// ========== ERROR MODAL COMPONENT ==========
interface ErrorModalProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

const ErrorModal = ({ visible, title, message, onClose }: ErrorModalProps) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}>
        <View style={{
          backgroundColor: "#ffffff",
          borderRadius: 16,
          padding: 24,
          width: "90%",
          maxWidth: 400,
          borderWidth: 1,
          borderColor: "#fecaca",
        }}>
          <View style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "#fef2f2",
            justifyContent: "center",
            alignItems: "center",
            alignSelf: "center",
            marginBottom: 16,
          }}>
            <Text style={{ color: "#dc2626", fontSize: 32, fontWeight: "bold" }}>!</Text>
          </View>

          <Text style={{
            fontSize: 18,
            fontWeight: "bold",
            color: "#dc2626",
            textAlign: "center",
            marginBottom: 8,
          }}>
            {title}
          </Text>

          <Text style={{
            fontSize: 16,
            color: "#6b7280",
            textAlign: "center",
            marginBottom: 24,
            lineHeight: 24,
          }}>
            {message}
          </Text>

          <TouchableOpacity
            onPress={onClose}
            style={{
              backgroundColor: "#dc2626",
              borderRadius: 12,
              padding: 16,
              alignItems: "center",
            }}
            activeOpacity={0.8}
          >
            <Text style={{ color: "#ffffff", fontSize: 16, fontWeight: "600" }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ========== MAIN LOGIN COMPONENT ==========
const Login = ({
  onLoginSuccess,
  onGuestContinue,
}: {
  onLoginSuccess: (userInfo: any) => void;
  onGuestContinue: () => void;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [successSubMessage, setSuccessSubMessage] = useState("");
  
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorTitle, setErrorTitle] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  
  const [isOffline, setIsOffline] = useState(false);

  // Check network status
  useEffect(() => {
    checkNetworkStatus();
    const interval = setInterval(checkNetworkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkNetworkStatus = async () => {
    const online = await networkUtils.isOnline();
    setIsOffline(!online);
  };

  // Start animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 70,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ========== FIXED LOGIN FUNCTION ==========
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showError("Validation Error", "Please enter email and password");
      return;
    }

    setLoading(true);

    try {
      const isOnline = await networkUtils.isOnline();
      
      if (!isOnline) {
        // OFFLINE MODE
        const savedUser = await AsyncStorage.getItem(`user_${email}`);
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          
          if (userData.password === password) {
            const userInfo = {
              id: userData.id,
              name: userData.name,
              email: userData.email,
              isLoggedIn: true,
              loginMethod: "offline",
              loginTime: new Date().toISOString(),
              needsSync: true,
              token: userData.token,
            };
            
            await AsyncStorage.setItem("userInfo", JSON.stringify(userInfo));
            
            setSuccessMessage("Logged In Offline");
            setSuccessSubMessage("Some features may be limited until you reconnect");
            setShowSuccessModal(true);
          } else {
            showError("Offline Login Failed", "Incorrect password");
          }
        } else {
          showError("Offline Login Failed", "User not found. Please connect to internet to login.");
        }
      } else {
        // ✅ FIXED: ONLINE MODE - CORRECT API RESPONSE HANDLING
        const result = await authAPI.login({ email, password });
        
        console.log("Login API Result:", {
          success: result.success,
          message: result.message,
          hasData: !!result.data,
          hasToken: !!result.data?.token
        });
        
        // ✅ CORRECT CHECK: According to your API response
        if (result.success && result.data?.token) {
          // Save user credentials locally for offline login
          const userData = {
            id: result.data._id || `user_${Date.now()}`,
            name: result.data.name || email.split('@')[0],
            email: email,
            password: password, // Note: In production, use secure storage
            token: result.data.token,
            lastLogin: new Date().toISOString(),
          };
          
          await AsyncStorage.setItem(`user_${email}`, JSON.stringify(userData));
          
          // Create user info for app
          const userInfo = {
            id: userData.id,
            name: userData.name,
            email: email,
            token: result.data.token,
            isLoggedIn: true,
            loginMethod: "email",
            loginTime: new Date().toISOString(),
            serverData: result.data // Store full server response
          };
          
          await AsyncStorage.setItem("userInfo", JSON.stringify(userInfo));
          
          try {
            await userDB.saveUserToken(email, result.data.token, userData.name);
          } catch (dbError) {
            console.log("Database save warning:", dbError);
          }
          
          // ✅ Show success and auto redirect
          setSuccessMessage("Login Successful!");
          setSuccessSubMessage(`Welcome ${userData.name}`);
          setShowSuccessModal(true);
          
        } else {
          // ✅ Show proper error message from API
          const errorMsg = result.message || "Invalid email or password";
          showError("Login Failed", errorMsg);
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      showError("Login Error", error.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ========== FIXED REGISTRATION FUNCTION ==========
  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showError("Validation Error", "Please fill all fields");
      return;
    }

    if (password.length < 6) {
      showError("Validation Error", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const isOnline = await networkUtils.isOnline();
      
      if (!isOnline) {
        showError("Offline Registration", "Please connect to internet to create account");
        return;
      }

      // ✅ Call registration API
      const result = await authAPI.register({ name, email, password });
      
      console.log("Registration API Result:", {
        success: result.success,
        message: result.message,
        hasData: !!result.data
      });
      
      if (result.success && result.data) {
        // ✅ Registration successful, now auto login
        console.log("Registration successful, attempting auto login...");
        
        const loginResult = await authAPI.login({ email, password });
        
        console.log("Auto login result:", {
          success: loginResult.success,
          hasToken: !!loginResult.data?.token
        });
        
        if (loginResult.success && loginResult.data?.token) {
          // Save user data locally
          const userData = {
            id: loginResult.data._id || result.data._id || `user_${Date.now()}`,
            name: name,
            email: email,
            password: password,
            token: loginResult.data.token,
            lastLogin: new Date().toISOString(),
          };
          
          await AsyncStorage.setItem(`user_${email}`, JSON.stringify(userData));
          
          const userInfo = {
            id: userData.id,
            name: name,
            email: email,
            token: loginResult.data.token,
            isLoggedIn: true,
            loginMethod: "email",
            loginTime: new Date().toISOString(),
            serverData: loginResult.data
          };
          
          await AsyncStorage.setItem("userInfo", JSON.stringify(userInfo));
          
          try {
            await userDB.saveUserToken(email, loginResult.data.token, name);
          } catch (dbError) {
            console.log("Database save warning:", dbError);
          }
          
          // ✅ Show success and auto redirect to home
          setSuccessMessage("Account Created!");
          setSuccessSubMessage(`Welcome ${name}`);
          setShowSuccessModal(true);
          
        } else {
          // ✅ Registration successful but login failed
          // Still save basic user info and show success
          const userData = {
            id: result.data._id || `user_${Date.now()}`,
            name: name,
            email: email,
            password: password,
            lastLogin: new Date().toISOString(),
          };
          
          await AsyncStorage.setItem(`user_${email}`, JSON.stringify(userData));
          
          const userInfo = {
            id: userData.id,
            name: name,
            email: email,
            isLoggedIn: false,
            loginMethod: "email",
            loginTime: new Date().toISOString(),
            needsLogin: true
          };
          
          await AsyncStorage.setItem("userInfo", JSON.stringify(userInfo));
          
          // Show message asking to login
          setSuccessMessage("Registration Successful!");
          setSuccessSubMessage("Please login with your new account");
          setShowSuccessModal(true);
          
          // Switch to login mode
          setTimeout(() => {
            setIsLoginMode(true);
          }, 2000);
        }
      } else {
        // ✅ Registration failed
        const errorMsg = result.message || "Unable to create account";
        showError("Registration Failed", errorMsg);
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      showError("Registration Error", error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Handle Guest Login
  const handleGuestLogin = async () => {
    const guestUser = {
      id: `guest_${Date.now()}`,
      name: "Guest User",
      email: null,
      photo: null,
      loginMethod: "guest",
      loginTime: new Date().toISOString(),
      isLoggedIn: false,
    };

    await AsyncStorage.setItem("userInfo", JSON.stringify(guestUser));
    setSuccessMessage("Welcome Guest!");
    setSuccessSubMessage("You can browse but some features are limited");
    setShowSuccessModal(true);
  };

  // ========== FIXED: Handle success modal completion ==========
  const handleAnimationComplete = () => {
    setShowSuccessModal(false);
    
    // Check if it's guest or regular user
    if (successMessage.includes("Guest")) {
      onGuestContinue();
    } else {
      // ✅ FOR BOTH LOGIN AND REGISTRATION: Redirect to home
      AsyncStorage.getItem("userInfo").then((userString) => {
        if (userString) {
          try {
            const user = JSON.parse(userString);
            console.log("Redirecting user:", user.name);
            onLoginSuccess(user); // ✅ This will redirect to home
          } catch (e) {
            // Fallback if parsing fails
            onLoginSuccess({
              id: `user_${Date.now()}`,
              name: name || "User",
              email: email,
              isLoggedIn: true,
              loginMethod: "email",
              loginTime: new Date().toISOString(),
            });
          }
        } else {
          // Fallback if no user info
          onLoginSuccess({
            id: `user_${Date.now()}`,
            name: name || "User",
            email: email,
            isLoggedIn: true,
            loginMethod: "email",
            loginTime: new Date().toISOString(),
          });
        }
      }).catch(() => {
        // Direct redirect on error
        onLoginSuccess({
          id: `user_${Date.now()}`,
          name: name || "User",
          email: email,
          isLoggedIn: true,
          loginMethod: "email",
          loginTime: new Date().toISOString(),
        });
      });
    }
  };

  // Show error modal
  const showError = (title: string, message: string) => {
    setErrorTitle(title);
    setErrorMessage(message);
    setShowErrorModal(true);
  };

  // Clear form
  const clearForm = () => {
    setEmail("");
    setPassword("");
    setName("");
  };

  // Toggle between login/register
  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    clearForm();
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{
          flex: 1,
          backgroundColor: "#ffffff",
          paddingHorizontal: 24,
          paddingTop: height * 0.05,
        }}>
          <SuccessModal
            visible={showSuccessModal}
            message={successMessage}
            subMessage={successSubMessage}
            onAnimationComplete={handleAnimationComplete}
          />

          <ErrorModal
            visible={showErrorModal}
            title={errorTitle}
            message={errorMessage}
            onClose={() => setShowErrorModal(false)}
          />

          {isOffline && (
            <View style={{
              backgroundColor: "#fef3c7",
              padding: 12,
              borderRadius: 12,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: "#fbbf24",
              flexDirection: "row",
              alignItems: "center",
            }}>
              <Text style={{ fontSize: 20, marginRight: 8 }}>📶</Text>
              <Text style={{ flex: 1, color: "#92400e", fontSize: 14 }}>
                You are offline. Login with previously used credentials only.
              </Text>
            </View>
          )}

          <Animated.View style={[{
            alignItems: "center",
            marginBottom: 40,
            zIndex: 10,
          }, {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }]}>
            <View style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: "#3b82f6",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 16,
              shadowColor: "#3b82f6",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 5,
            }}>
              <Text style={{
                fontSize: 24,
                fontWeight: "800",
                color: "#ffffff",
                letterSpacing: 1,
              }}>
                CJ
              </Text>
            </View>
            <Text style={{
              fontSize: 20,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 4,
            }}>
              Contractor Job App
            </Text>
            <Text style={{
              fontSize: 14,
              color: "#6b7280",
              fontWeight: "500",
              letterSpacing: 1,
            }}>
              Work Offline, Sync Online
            </Text>
          </Animated.View>

          <Animated.View style={[{
            backgroundColor: "#ffffff",
            borderRadius: 24,
            padding: 24,
            width: "100%",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 5,
            borderWidth: 1,
            borderColor: "#f3f4f6",
            marginBottom: 20,
          }, {
            opacity: fadeAnim,
            transform: [{
              translateY: slideAnim.interpolate({
                inputRange: [0, 30],
                outputRange: [0, 20],
              }),
            }],
          }]}>
            <View style={{ alignItems: "center", marginBottom: 32 }}>
              <Text style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "#111827",
                marginBottom: 8,
              }}>
                {isLoginMode ? "Welcome Back 👋" : "Create Account 🚀"}
              </Text>
              <Text style={{
                fontSize: 16,
                color: "#6b7280",
                textAlign: "center",
                lineHeight: 24,
              }}>
                {isLoginMode 
                  ? "Sign in to manage your contractor jobs" 
                  : "Create an account to get started"}
              </Text>
            </View>

            {!isLoginMode && (
              <View style={{ marginBottom: 16 }}>
                <Text style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                  marginLeft: 4,
                }}>
                  Full Name
                </Text>
                <TextInput
                  style={{
                    backgroundColor: "#f9fafb",
                    borderWidth: 1,
                    borderColor: "#e5e7eb",
                    borderRadius: 12,
                    padding: 16,
                    fontSize: 16,
                    color: "#111827",
                  }}
                  placeholder="John Doe"
                  placeholderTextColor="#9ca3af"
                  value={name}
                  onChangeText={setName}
                  editable={!loading}
                />
              </View>
            )}

            <View style={{ marginBottom: 16 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 8,
                marginLeft: 4,
              }}>
                Email Address
              </Text>
              <TextInput
                style={{
                  backgroundColor: "#f9fafb",
                  borderWidth: 1,
                  borderColor: "#e5e7eb",
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 16,
                  color: "#111827",
                }}
                placeholder="you@example.com"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                editable={!loading}
              />
            </View>

            <View style={{ marginBottom: 24 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 8,
                marginLeft: 4,
              }}>
                Password
              </Text>
              <TextInput
                style={{
                  backgroundColor: "#f9fafb",
                  borderWidth: 1,
                  borderColor: "#e5e7eb",
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 16,
                  color: "#111827",
                }}
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#3b82f6",
                borderRadius: 12,
                padding: 18,
                alignItems: "center",
                marginBottom: 16,
                opacity: loading ? 0.7 : 1,
              }}
              onPress={isLoginMode ? handleLogin : handleRegister}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={{
                  color: "#ffffff",
                  fontSize: 16,
                  fontWeight: "600",
                }}>
                  {isLoginMode ? "Sign In" : "Create Account"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={{ alignItems: "center", paddingVertical: 12 }}
              onPress={toggleMode}
              disabled={loading}
            >
              <Text style={{
                color: "#6b7280",
                fontSize: 14,
                fontWeight: "500",
              }}>
                {isLoginMode 
                  ? "Don't have an account? Sign Up" 
                  : "Already have an account? Sign In"}
              </Text>
            </TouchableOpacity>

            <View style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 24,
            }}>
              <View style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
              <Text style={{
                paddingHorizontal: 16,
                fontSize: 14,
                color: "#6b7280",
                fontWeight: "500",
              }}>
                OR
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#f9fafb",
                borderRadius: 12,
                padding: 16,
                borderWidth: 2,
                borderColor: "#e5e7eb",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={handleGuestLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 20, marginRight: 12 }}>👤</Text>
              <Text style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#374151",
              }}>
                Continue as Guest
              </Text>
            </TouchableOpacity>

            <View style={{
              backgroundColor: "#f8fafc",
              borderRadius: 12,
              padding: 16,
              marginTop: 24,
              borderWidth: 1,
              borderColor: "#e2e8f0",
            }}>
              <Text style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#1e293b",
                marginBottom: 8,
              }}>
                💡 Offline Features
              </Text>
              <Text style={{
                fontSize: 13,
                color: "#64748b",
                lineHeight: 20,
              }}>
                {isOffline 
                  ? "Login with previously used credentials. New accounts require internet."
                  : "You can login offline with previously used credentials. All features available."}
              </Text>
            </View>
          </Animated.View>

          <Animated.View style={[{
            paddingHorizontal: 24,
            alignItems: "center",
            paddingBottom: 40,
          }, {
            opacity: fadeAnim,
          }]}>
            <Text style={{
              fontSize: 12,
              color: "#6b7280",
              textAlign: "center",
              lineHeight: 20,
            }}>
              By continuing, you agree to our{" "}
              <Text style={{ color: "#3b82f6", fontWeight: "600" }}>
                Terms
              </Text>{" "}
              &{" "}
              <Text style={{ color: "#3b82f6", fontWeight: "600" }}>
                Privacy Policy
              </Text>
            </Text>
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;