
import React from "react";
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSavedDestinations } from "../context/SavedDestinationsContext";

const destinationInfo = {
  Manali: {
    description:
      "Surrounded by snow-covered mountains and beautiful valleys, Manali is a perfect escape for nature lovers and adventure seekers.",
    attractions: ["Solang Valley", "Rohtang Pass", "Hadimba Temple"],
    bestTime: "October to June",
  },
  Goa: {
    description:
      "Discover golden beaches, coastal sunsets, vibrant markets and the relaxed atmosphere of India's favourite beach destination.",
    attractions: ["Baga Beach", "Fort Aguada", "Dudhsagar Falls"],
    bestTime: "November to February",
  },
  Bali: {
    description:
      "Experience tropical beaches, lush rice terraces, ancient temples and the unique culture of Indonesia's beautiful island.",
    attractions: ["Uluwatu Temple", "Ubud", "Nusa Penida"],
    bestTime: "April to October",
  },
  "Swiss Alps": {
    description:
      "Explore spectacular mountain landscapes, peaceful alpine villages and breathtaking views in the heart of Switzerland.",
    attractions: ["Jungfraujoch", "Zermatt", "Lake Geneva"],
    bestTime: "June to September",
  },
};

export default function DestinationDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isSaved, toggleSaved } = useSavedDestinations();

  const getParam = (value) =>
    Array.isArray(value) ? value[0] : value || "";

  const name = getParam(params.name) || "Destination";
  const country = getParam(params.country);
  const type = getParam(params.type);
  const category = getParam(params.category);
  const image = getParam(params.image);
  const tag = getParam(params.tag);

  const destination = { name, country, type, category, image, tag };
  const saved = isSaved(name);

  const info = destinationInfo[name] || {
    description:
      "Discover beautiful landscapes, local experiences and unforgettable places at this destination.",
    attractions: ["Explore local attractions", "Discover local culture"],
    bestTime: "Depends on the destination",
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <ImageBackground
          source={image ? { uri: image } : undefined}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            <View style={styles.topActions}>
              <Pressable onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={23} color="#253D32" />
              </Pressable>

              <Pressable
                onPress={() => toggleSaved(destination)}
                style={styles.saveButton}
              >
                <Ionicons
                  name={saved ? "heart" : "heart-outline"}
                  size={23}
                  color={saved ? "#C94C4C" : "#253D32"}
                />
              </Pressable>
            </View>

            <View style={styles.heroContent}>
              <Text style={styles.tag}>{tag}</Text>
              <Text style={styles.heroTitle}>{name}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={15} color="#FFFFFF" />
                <Text style={styles.location}>{country}</Text>
              </View>
            </View>
          </View>
        </ImageBackground>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>DISCOVER YOUR DESTINATION</Text>
          <Text style={styles.heading}>About this place</Text>
          <Text style={styles.description}>{info.description}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoCard}>
              <Ionicons name="globe-outline" size={22} color="#304B3B" />
              <Text style={styles.infoLabel}>TRIP TYPE</Text>
              <Text style={styles.infoValue}>{type || "Not specified"}</Text>
            </View>

            <View style={styles.infoCard}>
              <Ionicons name="compass-outline" size={22} color="#304B3B" />
              <Text style={styles.infoLabel}>CATEGORY</Text>
              <Text style={styles.infoValue}>{category || "Not specified"}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Popular attractions</Text>
            {info.attractions.map((attraction, index) => (
              <View key={attraction} style={styles.attractionRow}>
                <View style={styles.number}>
                  <Text style={styles.numberText}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>
                </View>
                <Text style={styles.attractionName}>{attraction}</Text>
                <Ionicons name="arrow-forward" size={17} color="#8B8B80" />
              </View>
            ))}
          </View>

          <View style={styles.bestTimeCard}>
            <Ionicons name="calendar-outline" size={23} color="#304B3B" />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>BEST TIME TO VISIT</Text>
              <Text style={styles.bestTime}>{info.bestTime}</Text>
            </View>
          </View>

          <Pressable
            style={[styles.mainSaveButton, saved && styles.savedButton]}
            onPress={() => toggleSaved(destination)}
          >
            <Ionicons
              name={saved ? "heart" : "heart-outline"}
              size={19}
              color="#FFFFFF"
            />
            <Text style={styles.mainSaveButtonText}>
              {saved ? "Remove from Saved" : "Save this destination"}
            </Text>
          </Pressable>

          <Text style={styles.footer}>
            Every journey begins with a destination.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F7F3" },
  hero: { height: 370, backgroundColor: "#D8DED4" },
  heroImage: { resizeMode: "cover" },
  heroOverlay: {
    flex: 1, justifyContent: "space-between",
    padding: 20, backgroundColor: "rgba(0,0,0,0.23)",
  },
  topActions: {
    flexDirection: "row", justifyContent: "space-between",
  },
  backButton: {
    width: 43, height: 43, borderRadius: 22, backgroundColor: "#FFFFFF",
    alignItems: "center", justifyContent: "center",
  },
  saveButton: {
    width: 43, height: 43, borderRadius: 22, backgroundColor: "#FFFFFF",
    alignItems: "center", justifyContent: "center",
  },
  heroContent: { paddingBottom: 12 },
  tag: {
    color: "#FFFFFF", fontSize: 10, fontWeight: "800",
    letterSpacing: 2, marginBottom: 9,
  },
  heroTitle: {
    color: "#FFFFFF", fontSize: 38, fontWeight: "800", letterSpacing: -1,
  },
  locationRow: {
    flexDirection: "row", alignItems: "center", marginTop: 8, gap: 5,
  },
  location: { color: "#FFFFFF", fontSize: 13 },
  content: { padding: 22, paddingBottom: 35 },
  eyebrow: {
    color: "#A18B6C", fontSize: 9, fontWeight: "800",
    letterSpacing: 2, marginBottom: 8,
  },
  heading: {
    fontSize: 23, fontWeight: "700", color: "#253D32", letterSpacing: -0.5,
  },
  description: {
    fontSize: 14, lineHeight: 23, color: "#77776F", marginTop: 12,
  },
  infoRow: { flexDirection: "row", gap: 12, marginTop: 23 },
  infoCard: {
    flex: 1, padding: 15, backgroundColor: "#FFFFFF",
    borderRadius: 14, borderWidth: 1, borderColor: "#ECEAE3", gap: 7,
  },
  infoLabel: {
    color: "#99968E", fontSize: 9, fontWeight: "700",
    letterSpacing: 1, marginTop: 5,
  },
  infoValue: { color: "#304B3B", fontSize: 14, fontWeight: "700" },
  section: { marginTop: 30 },
  attractionRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: "#E9E7DF", gap: 13,
  },
  number: {
    width: 35, height: 35, borderRadius: 10, backgroundColor: "#E8EAE1",
    justifyContent: "center", alignItems: "center",
  },
  numberText: { color: "#304B3B", fontSize: 11, fontWeight: "800" },
  attractionName: {
    flex: 1, color: "#253D32", fontSize: 14, fontWeight: "600",
  },
  bestTimeCard: {
    flexDirection: "row", alignItems: "center", gap: 14,
    padding: 17, backgroundColor: "#E9EAE1",
    borderRadius: 15, marginTop: 25,
  },
  bestTime: {
    fontSize: 15, color: "#304B3B", fontWeight: "700", marginTop: 5,
  },
  mainSaveButton: {
    marginTop: 25, paddingVertical: 16, borderRadius: 13,
    backgroundColor: "#304B3B", flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 9,
  },
  savedButton: { backgroundColor: "#8C514B" },
  mainSaveButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  footer: {
    textAlign: "center", fontSize: 12, color: "#99968E", marginTop: 30,
  },
});
