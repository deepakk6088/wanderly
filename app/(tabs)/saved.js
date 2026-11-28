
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
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSavedDestinations } from "../../context/SavedDestinationsContext";

export default function SavedScreen() {
  const router = useRouter();
  const { savedDestinations, isLoaded, removeSaved } =
    useSavedDestinations();

  const openDestination = (destination) => {
    router.push({
      pathname: "/destination-details",
      params: {
        name: destination.name,
        country: destination.country,
        type: destination.type,
        category: destination.category,
        image: destination.image,
        tag: destination.tag,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.brand}>wanderly.</Text>
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.heading}>Places worth{"\n"}remembering.</Text>
        <Text style={styles.description}>
          Keep the destinations that inspire your next adventure.
        </Text>

        {!isLoaded ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyDescription}>Loading your collection...</Text>
          </View>
        ) : savedDestinations.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="heart-outline" size={34} color="#304B3B" />
            </View>
            <Text style={styles.emptyTitle}>Nothing saved yet</Text>
            <Text style={styles.emptyDescription}>
              Explore destinations and tap the heart to add places here.
            </Text>
            <Pressable
              style={styles.exploreButton}
              onPress={() => router.navigate("/(tabs)/explore")}
            >
              <Text style={styles.exploreButtonText}>Explore destinations</Text>
              <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.collectionHeader}>
              <Text style={styles.collectionTitle}>Your saved places</Text>
              <Text style={styles.count}>
                {savedDestinations.length} {savedDestinations.length === 1 ? "PLACE" : "PLACES"}
              </Text>
            </View>

            {savedDestinations.map((destination) => (
              <View key={destination.name} style={styles.card}>
                <Pressable
                  onPress={() => openDestination(destination)}
                  style={styles.cardMain}
                >
                  <ImageBackground
                    source={{ uri: destination.image }}
                    style={styles.image}
                    imageStyle={styles.imageRadius}
                  >
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{destination.tag}</Text>
                    </View>
                  </ImageBackground>

                  <View style={styles.cardInfo}>
                    <Text style={styles.destinationName}>
                      {destination.name}
                    </Text>
                    <Text style={styles.country}>{destination.country}</Text>
                    <Text style={styles.category}>
                      {destination.type} · {destination.category}
                    </Text>
                    <Text style={styles.viewDetails}>
                      View destination <Text style={styles.arrow}>→</Text>
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  style={styles.removeButton}
                  onPress={() => removeSaved(destination.name)}
                  hitSlop={8}
                >
                  <Ionicons name="heart" size={22} color="#C94C4C" />
                </Pressable>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F7F3" },
  container: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 40 },
  brand: {
    fontSize: 29, fontWeight: "800", letterSpacing: -1.5, color: "#253D32",
  },
  eyebrow: {
    fontSize: 10, fontWeight: "700", letterSpacing: 2.2,
    color: "#9A805C", marginTop: 35, marginBottom: 12,
  },
  heading: {
    fontSize: 37, lineHeight: 43, fontWeight: "700",
    letterSpacing: -1.5, color: "#253D32",
  },
  description: {
    marginTop: 12, fontSize: 14, lineHeight: 22,
    color: "#77776F", maxWidth: 310,
  },
  collectionHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginTop: 35, marginBottom: 17,
  },
  collectionTitle: { fontSize: 18, fontWeight: "700", color: "#253D32" },
  count: { fontSize: 10, fontWeight: "700", letterSpacing: 1, color: "#99968E" },
  card: {
    backgroundColor: "#FFFFFF", borderRadius: 16, padding: 11,
    marginBottom: 15, borderWidth: 1, borderColor: "#ECEAE3",
    flexDirection: "row", alignItems: "center",
  },
  cardMain: { flex: 1, flexDirection: "row", alignItems: "center" },
  image: { width: 112, height: 125, justifyContent: "flex-start", padding: 8 },
  imageRadius: { borderRadius: 11 },
  tag: {
    alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 7, paddingVertical: 5, borderRadius: 5,
  },
  tagText: { fontSize: 8, fontWeight: "800", color: "#304B3B" },
  cardInfo: { flex: 1, paddingHorizontal: 12 },
  destinationName: { fontSize: 17, fontWeight: "700", color: "#253D32" },
  country: { fontSize: 11, color: "#85847B", marginTop: 4 },
  category: { fontSize: 10, color: "#99968E", marginTop: 7 },
  viewDetails: {
    fontSize: 11, fontWeight: "700", color: "#304B3B", marginTop: 12,
  },
  arrow: { fontSize: 14 },
  removeButton: { padding: 7 },
  emptyState: { alignItems: "center", paddingHorizontal: 20, paddingVertical: 55 },
  emptyIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "#E8EAE1", alignItems: "center",
    justifyContent: "center", marginBottom: 18,
  },
  emptyTitle: { fontSize: 19, fontWeight: "700", color: "#253D32" },
  emptyDescription: {
    fontSize: 13, color: "#85847B", textAlign: "center",
    lineHeight: 21, marginTop: 9,
  },
  exploreButton: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 9, backgroundColor: "#304B3B", borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 14, marginTop: 22,
  },
  exploreButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
});
