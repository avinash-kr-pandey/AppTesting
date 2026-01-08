// app/SplashScreen.tsx - Fixed Version with useNativeDriver issues resolved
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
  Platform,
} from "react-native";

const { width, height } = Dimensions.get("window");

// Enhanced Particle Component
const Particle = ({
  id,
  startX,
  startY,
  delay,
  color,
  size = 8,
  isStar = false,
}: {
  id: number;
  startX: number;
  startY: number;
  delay: number;
  color: string;
  size?: number;
  isStar?: boolean;
}) => {
  const [animValue] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1,
            duration: 600,
            easing: Easing.out(Easing.back(1.5)),
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0.9,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 0,
              duration: 1500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    }, delay);

    return () => clearTimeout(timer);
  }, []);

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [width / 2, startX],
  });

  const translateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [height / 2, startY],
  });

  const opacity = animValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0.9],
  });

  const scale = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 0.4],
  });

  return (
    <>
      {/* Main particle */}
      <Animated.View
        style={[
          isStar ? styles.starParticle : styles.particle,
          {
            backgroundColor: color,
            width: size,
            height: size,
            borderRadius: isStar ? 0 : size / 2,
            opacity,
            transform: [{ translateX }, { translateY }, { scale }],
          },
        ]}
      />
      {/* Pulse effect */}
      <Animated.View
        style={[
          isStar ? styles.starParticle : styles.particle,
          {
            backgroundColor: color,
            width: size * 2,
            height: size * 2,
            borderRadius: isStar ? 0 : size,
            position: "absolute",
            opacity: pulseOpacity,
            transform: [{ translateX }, { translateY }, { scale: pulseScale }],
          },
        ]}
      />
    </>
  );
};

// Floating Element Component
const FloatingElement = ({
  icon,
  delay = 0,
}: {
  icon: string;
  delay?: number;
}) => {
  const [floatAnim] = useState(new Animated.Value(0));
  const [rotateAnim] = useState(new Animated.Value(0));
  const [glowAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(() => {
      // Floating animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 2000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Slow rotation
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 8000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();

      // Glow pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, delay);

    return () => clearTimeout(timer);
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.8],
  });

  return (
    <Animated.View
      style={{
        position: "absolute",
        opacity: glowOpacity,
        transform: [{ translateY }, { rotate }],
      }}
    >
      <Text style={styles.floatingIcon}>{icon}</Text>
    </Animated.View>
  );
};

const SplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  // Main animations
  const [logoScale] = useState(new Animated.Value(0.8));
  const [logoOpacity] = useState(new Animated.Value(0));
  const [logoGlowOpacity] = useState(new Animated.Value(0));
  const [crownGlowOpacity] = useState(new Animated.Value(0));

  // Crown animations
  const [crownScale] = useState(new Animated.Value(0));
  const [crownRotate] = useState(new Animated.Value(0));
  const [crownFloat] = useState(new Animated.Value(0));

  // Background animations
  const [bgPulse] = useState(new Animated.Value(0));

  // Text animations
  const [textSlide] = useState(new Animated.Value(width));
  const [subtitleOpacity] = useState(new Animated.Value(0));
  const [textColorOpacity] = useState(new Animated.Value(0));
  const [textGlow] = useState(new Animated.Value(0));

  // Loading animations - FIXED: useNativeDriver issues resolved
  const [loadingWidth] = useState(new Animated.Value(0));
  const [loadingDots] = useState(new Animated.Value(0));

  // Word by word animation
  const [word1Opacity] = useState(new Animated.Value(0));
  const [word2Opacity] = useState(new Animated.Value(0));
  const [word3Opacity] = useState(new Animated.Value(0));

  useEffect(() => {
    // Complex animation sequence
    Animated.parallel([
      // Background pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(bgPulse, {
            toValue: 1,
            duration: 4000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(bgPulse, {
            toValue: 0,
            duration: 4000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ),

      // Crown animations
      Animated.sequence([
        Animated.delay(200),
        Animated.parallel([
          Animated.spring(crownScale, {
            toValue: 1,
            friction: 8,
            tension: 80,
            useNativeDriver: true,
          }),
          Animated.timing(crownRotate, {
            toValue: 1,
            duration: 1200,
            easing: Easing.bezier(0.68, -0.55, 0.265, 1.55),
            useNativeDriver: true,
          }),
          Animated.timing(crownGlowOpacity, {
            toValue: 0.7,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
        Animated.loop(
          Animated.sequence([
            Animated.timing(crownFloat, {
              toValue: 1,
              duration: 2000,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(crownFloat, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ])
        ),
      ]),

      // Word by word text animation
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(word1Opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.delay(100),
        Animated.timing(word2Opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.delay(100),
        Animated.timing(word3Opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),

      // Logo animations
      Animated.sequence([
        Animated.delay(400),
        Animated.parallel([
          Animated.spring(logoScale, {
            toValue: 1,
            friction: 6,
            tension: 100,
            useNativeDriver: true,
          }),
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(textSlide, {
            toValue: 0,
            duration: 800,
            easing: Easing.out(Easing.back(1.2)),
            useNativeDriver: true,
          }),
          Animated.timing(textColorOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(logoGlowOpacity, {
            toValue: 0.5,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(textGlow, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // Glow opacity animations
      Animated.sequence([
        Animated.delay(600),
        Animated.loop(
          Animated.sequence([
            Animated.timing(logoGlowOpacity, {
              toValue: 0.8,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(logoGlowOpacity, {
              toValue: 0.5,
              duration: 1500,
              useNativeDriver: true,
            }),
          ])
        ),
      ]),

      // Subtitle animations
      Animated.sequence([
        Animated.delay(1000),
        Animated.parallel([
          Animated.timing(subtitleOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // Loading animations - FIXED
      Animated.sequence([
        Animated.delay(1200),
        Animated.parallel([
          Animated.timing(loadingWidth, {
            toValue: 1,
            duration: 2000,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            useNativeDriver: false, // FIXED: width animation needs useNativeDriver: false
          }),
          Animated.loop(
            Animated.timing(loadingDots, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            })
          ),
        ]),
      ]),
    ]).start();

    // Fixed 3.5 seconds ke baad finish callback call karo
    const timer = setTimeout(() => {
      onFinish();
    }, 3500);

    return () => clearTimeout(timer);
  }, []);

  // Interpolations
  const crownRotateInterpolate = crownRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-180deg", "180deg"],
  });

  const crownFloatInterpolate = crownFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const bgPulseInterpolate = bgPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  const loadingWidthInterpolate = loadingWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.7],
  });

  const loadingDotsInterpolate = loadingDots.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // Particle data
  const particlesData = [
    {
      id: 1,
      startX: width / 2 - 100,
      startY: height / 2 - 80,
      delay: 0,
      color: "#3b82f6",
      size: 10,
    },
    {
      id: 2,
      startX: width / 2 + 110,
      startY: height / 2 - 60,
      delay: 150,
      color: "#8b5cf6",
      size: 12,
    },
    {
      id: 3,
      startX: width / 2 - 60,
      startY: height / 2 + 100,
      delay: 300,
      color: "#ef4444",
      size: 11,
    },
    {
      id: 4,
      startX: width / 2 + 80,
      startY: height / 2 + 90,
      delay: 200,
      color: "#10b981",
      size: 13,
    },
  ];

  // Floating elements data
  const floatingElements = [
    { id: 1, icon: "💎", x: width * 0.2, y: height * 0.3, delay: 500 },
    { id: 2, icon: "⚡", x: width * 0.8, y: height * 0.4, delay: 700 },
    { id: 3, icon: "✨", x: width * 0.15, y: height * 0.7, delay: 900 },
    { id: 4, icon: "🌟", x: width * 0.85, y: height * 0.65, delay: 1100 },
  ];

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <Animated.View
        style={[
          styles.background,
          {
            transform: [{ scale: bgPulseInterpolate }],
          },
        ]}
      >
        {/* Animated gradient rings */}
        <View style={styles.gradientRing1} />
        <View style={styles.gradientRing2} />
        <View style={styles.gradientRing3} />
      </Animated.View>

      {/* Animated particles */}
      {particlesData.map((particle) => (
        <Particle key={particle.id} {...particle} />
      ))}

      {/* Floating elements */}
      {floatingElements.map((element) => (
        <View
          key={element.id}
          style={{ position: "absolute", left: element.x, top: element.y }}
        >
          <FloatingElement icon={element.icon} delay={element.delay} />
        </View>
      ))}

      {/* Crown Glow Effect */}
      <Animated.View
        style={[
          styles.crownGlowEffect,
          {
            opacity: crownGlowOpacity,
            transform: [{ scale: crownScale }],
          },
        ]}
      />

      {/* Main Content Container */}
      <View style={styles.contentContainer}>
        {/* Crown with advanced animations */}
        <Animated.View
          style={[
            styles.crownContainer,
            {
              transform: [
                { scale: crownScale },
                { rotate: crownRotateInterpolate },
                { translateY: crownFloatInterpolate },
              ],
            },
          ]}
        >
          <View style={styles.crownWrapper}>
            <Text style={styles.crownIcon}>👑</Text>
            <Animated.View
              style={[
                styles.crownInnerGlow,
                {
                  opacity: crownGlowOpacity,
                },
              ]}
            />
          </View>
        </Animated.View>

        {/* Logo Container */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          {/* Logo text with word-by-word animation */}
          <View style={styles.textContainer}>
            <View style={styles.logoTextRow}>
              <Animated.View style={{ opacity: word1Opacity }}>
                <Text style={styles.logoText}>Gold</Text>
              </Animated.View>
              <Animated.View style={{ opacity: word2Opacity }}>
                <Text style={[styles.logoText, styles.highlightLogoText]}>
                  Crown
                </Text>
              </Animated.View>
            </View>

            <Animated.View
              style={[
                styles.labsContainer,
                {
                  opacity: word3Opacity,
                  transform: [{ translateX: textSlide }],
                },
              ]}
            >
              <Text style={styles.labsText}>labs</Text>
              <View style={styles.labsUnderline} />
            </Animated.View>
          </View>
        </Animated.View>

        {/* Tagline with animated sparkles */}
        <Animated.View
          style={[
            styles.taglineContainer,
            {
              opacity: subtitleOpacity,
            },
          ]}
        >
          <Text style={styles.tagline}>Building Future Tech</Text>
          <View style={styles.sparkleRow}>
            <Text style={styles.sparkleIcon}>🚀</Text>
            <Text style={styles.sparkleIcon}>⚡</Text>
            <Text style={styles.sparkleIcon}>💫</Text>
            <Text style={styles.sparkleIcon}>🌌</Text>
          </View>
        </Animated.View>
      </View>

      {/* Loading indicator with enhanced animation */}
      <View style={styles.loadingContainer}>
        <View style={styles.loadingBarBackground}>
          <Animated.View
            style={[
              styles.loadingBar,
              {
                width: loadingWidthInterpolate,
              },
            ]}
          />
        </View>

        <View style={styles.loadingTextContainer}>
          <Text style={styles.loadingText}>Crafting Excellence</Text>
          <View style={styles.dotsContainer}>
            <Animated.Text
              style={[
                styles.dot,
                {
                  opacity: loadingDotsInterpolate.interpolate({
                    inputRange: [0, 0.33, 0.66, 1],
                    outputRange: [0.3, 1, 0.3, 0.3],
                  }),
                },
              ]}
            >
              .
            </Animated.Text>
            <Animated.Text
              style={[
                styles.dot,
                {
                  opacity: loadingDotsInterpolate.interpolate({
                    inputRange: [0, 0.33, 0.66, 1],
                    outputRange: [0.3, 0.3, 1, 0.3],
                  }),
                },
              ]}
            >
              .
            </Animated.Text>
            <Animated.Text
              style={[
                styles.dot,
                {
                  opacity: loadingDotsInterpolate.interpolate({
                    inputRange: [0, 0.33, 0.66, 1],
                    outputRange: [0.3, 0.3, 0.3, 1],
                  }),
                },
              ]}
            >
              .
            </Animated.Text>
          </View>
        </View>
      </View>

      {/* Copyright with tech badges */}
      <Animated.View
        style={[
          styles.footerContainer,
          {
            opacity: subtitleOpacity,
          },
        ]}
      >
        <Text style={styles.copyright}>© 2024 GoldCrown Labs</Text>
        <View style={styles.techBadges}>
          <Text style={styles.badge}>AI</Text>
          <Text style={styles.badge}>ML</Text>
          <Text style={styles.badge}>IoT</Text>
          <Text style={styles.badge}>Cloud</Text>
        </View>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000814",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  background: {
    position: "absolute",
    width: "120%",
    height: "120%",
    alignItems: "center",
    justifyContent: "center",
  },
  gradientRing1: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: "rgba(30, 41, 59, 0.3)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.1)",
  },
  gradientRing2: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.15)",
  },
  gradientRing3: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(10, 15, 35, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.2)",
  },
  contentContainer: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
    marginTop: -40,
  },
  crownGlowEffect: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(251, 191, 36, 0.2)",
  },
  crownContainer: {
    marginBottom: 30,
    zIndex: 30,
  },
  crownWrapper: {
    shadowColor: "#fbbf24",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 25,
    elevation: Platform.OS === "android" ? 25 : 0,
  },
  crownIcon: {
    fontSize: 72,
    color: "#fbbf24",
  },
  crownInnerGlow: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 215, 0, 0.4)",
    top: 6,
    left: 6,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
    position: "relative",
  },
  textContainer: {
    alignItems: "center",
  },
  logoTextRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoText: {
    fontSize: 48,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 1,
    textShadowColor: "rgba(255, 255, 255, 0.3)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  highlightLogoText: {
    color: "#fbbf24",
    marginLeft: 8,
    textShadowColor: "rgba(251, 191, 36, 0.6)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  labsContainer: {
    alignItems: "center",
    marginTop: 5,
  },
  labsText: {
    fontSize: 32,
    fontWeight: "300",
    color: "#cbd5e1",
    letterSpacing: 6,
  },
  labsUnderline: {
    width: 100,
    height: 2,
    backgroundColor: "rgba(251, 191, 36, 0.5)",
    marginTop: 2,
    borderRadius: 1,
  },
  taglineContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  tagline: {
    color: "#e2e8f0",
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  sparkleRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  sparkleIcon: {
    fontSize: 28,
    marginHorizontal: 8,
    color: "#fbbf24",
  },
  particle: {
    position: "absolute",
  },
  starParticle: {
    position: "absolute",
  },
  floatingIcon: {
    fontSize: 36,
  },
  loadingContainer: {
    position: "absolute",
    bottom: 140,
    width: "80%",
    alignItems: "center",
  },
  loadingBarBackground: {
    width: "100%",
    height: 10,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    position: "relative",
  },
  loadingBar: {
    height: "100%",
    backgroundColor: "#fbbf24",
    borderRadius: 5,
  },
  loadingTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingText: {
    color: "#94a3b8",
    fontSize: 14,
    letterSpacing: 1.2,
    fontWeight: "500",
  },
  dotsContainer: {
    flexDirection: "row",
    marginLeft: 5,
  },
  dot: {
    color: "#fbbf24",
    fontSize: 24,
    marginHorizontal: 1,
    fontWeight: "bold",
  },
  footerContainer: {
    position: "absolute",
    bottom: 60,
    alignItems: "center",
  },
  copyright: {
    color: "#64748b",
    fontSize: 12,
    letterSpacing: 1,
    fontWeight: "400",
    marginBottom: 10,
  },
  techBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    maxWidth: 300,
  },
  badge: {
    color: "rgba(251, 191, 36, 0.8)",
    fontSize: 10,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 3,
    margin: 3,
    borderRadius: 10,
    backgroundColor: "rgba(251, 191, 36, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.3)",
  },
});
