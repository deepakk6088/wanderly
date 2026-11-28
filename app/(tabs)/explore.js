
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useSavedDestinations } from "../../context/SavedDestinationsContext";

const destinations = [
  {
    name: "Manali",
    country: "Himachal Pradesh, India",
    type: "National",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    tag: "MOUNTAINS",
  },
  {
    name: "Goa",
    country: "India",
    type: "National",
    category: "Beaches",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900",
    tag: "BEACHES",
  },
  {
    name: "Bali",
    country: "Indonesia",
    type: "International",
    category: "Beaches",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    tag: "TROPICAL",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    type: "International",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900",
    tag: "ADVENTURE",
  },
];

const categories = ["All", "Mountains", "Beaches", "Cities", "Adventure"];

export default function ExploreScreen() {
  const router = useRouter();
  const { isSaved, toggleSaved } = useSavedDestinations();

  const [travelType, setTravelType] = useState("National");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredDestinations = useMemo(() => {
    return destinations.filter((destination) => {
      const matchesType = destination.type === travelType;
      const matchesCategory =
        activeCategory === "All" ||
        destination.category === activeCategory;
      const query = search.trim().toLowerCase();
      const matchesSearch =
        destination.name.toLowerCase().includes(query) ||
        destination.country.toLowerCase().includes(query);

      return matchesType && matchesCategory && matchesSearch;
    });
  }, [travelType, activeCategory, search]);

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

  const featuredDestination = destinations[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>wanderly.</Text>
            <Text style={styles.headerSubtitle}>FIND YOUR NEXT ESCAPE</Text>
          </View>
          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Text style={styles.profileInitial}>D</Text>
          </Pressable>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>EXPLORE THE WORLD</Text>
          <Text style={styles.heading}>
            Where will{"\n"}you go <Text style={styles.headingAccent}>next?</Text>
          </Text>
          <Text style={styles.description}>
            Discover places, create memories and make every journey count.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations..."
            placeholderTextColor="#99968E"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.travelTypeContainer}>
          {["National", "International"].map((type) => (
            <Pressable
              key={type}
              onPress={() => {
                setTravelType(type);
                setActiveCategory("All");
              }}
              style={[
                styles.travelTypeButton,
                travelType === type && styles.travelTypeActive,
              ]}
            >
              <Text
                style={[
                  styles.travelTypeText,
                  travelType === type && styles.travelTypeTextActive,
                ]}
              >
                {type === "National" ? "🇮🇳  " : "🌍  "}
                {type}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>INSPIRATION FOR YOU</Text>
            <Text style={styles.sectionTitle}>Featured escape</Text>
          </View>
          <Text style={styles.smallArrow}>01 / 04</Text>
        </View>

        <Pressable
          style={styles.featuredCard}
          onPress={() => openDestination(featuredDestination)}
        >
          <ImageBackground
            source={{ uri: featuredDestination.image }}
            style={styles.featuredImage}
            imageStyle={styles.featuredImageRadius}
          >
            <View style={styles.featuredOverlay}>
              <View style={styles.featuredTag}>
                <Text style={styles.featuredTagText}>✦ EDITOR'S PICK</Text>
              </View>
              <View>
                <Text style={styles.featuredLocation}>HIMACHAL PRADESH, INDIA</Text>
                <Text style={styles.featuredTitle}>Discover Manali.</Text>
                <Text style={styles.featuredSubtitle}>
                  Mountains, valleys and unforgettable views.
                </Text>
              </View>
            </View>
          </ImageBackground>
        </Pressable>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>FIND YOUR VIBE</Text>
            <Text style={styles.sectionTitle}>Explore places</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => (
            <Pressable
              key={category}
              onPress={() => setActiveCategory(category)}
              style={[
                styles.categoryButton,
                activeCategory === category && styles.categoryActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === category && styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.destinationGrid}>
          {filteredDestinations.map((destination) => {
            const saved = isSaved(destination.name);

            return (
              <Pressable
                key={destination.name}
                style={styles.destinationCard}
                onPress={() => openDestination(destination)}
              >
                <ImageBackground
                  source={{ uri: destination.image }}
                  style={styles.destinationImage}
                  imageStyle={styles.destinationImageRadius}
                >
                  <View style={styles.destinationTag}>
                    <Text style={styles.destinationTagText}>
                      {destination.tag}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.favoriteButton}
                    onPress={(event) => {
                      event.stopPropagation();
                      toggleSaved(destination);
                    }}
                    hitSlop={8}
                  >
                    <Text style={[styles.favoriteIcon, saved && styles.favoriteActive]}>
                      {saved ? "♥" : "♡"}
                    </Text>
                  </Pressable>
                </ImageBackground>

                <View style={styles.destinationInfo}>
                  <Text style={styles.destinationName}>{destination.name}</Text>
                  <Text style={styles.destinationCountry}>
                    {destination.country}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {filteredDestinations.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🧭</Text>
            <Text style={styles.emptyTitle}>No places found</Text>
            <Text style={styles.emptyDescription}>
              Try another search or category.
            </Text>
          </View>
        )}

        <View style={styles.bottomMessage}>
          <Text style={styles.bottomMessageTitle}>
            The world is yours to explore.
          </Text>
          <Text style={styles.bottomMessageText}>
            Start planning a journey worth remembering.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F7F3" },
  container: { paddingHorizontal: 22, paddingBottom: 35 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  brand: {
    fontSize: 29, fontWeight: "800", letterSpacing: -1.5, color: "#253D32",
  },
  headerSubtitle: { fontSize: 9, letterSpacing: 2, color: "#89877E", marginTop: 2 },
  profileButton: {
    width: 43, height: 43, borderRadius: 22, backgroundColor: "#E6E9DF",
    justifyContent: "center", alignItems: "center",
  },
  profileInitial: { fontSize: 17, fontWeight: "700", color: "#344A3B" },
  intro: { marginTop: 35, marginBottom: 22 },
  eyebrow: {
    fontSize: 10, fontWeight: "700", letterSpacing: 2.2,
    color: "#9A805C", marginBottom: 12,
  },
  heading: {
    fontSize: 43, lineHeight: 49, fontWeight: "700",
    letterSpacing: -2, color: "#253D32",
  },
  headingAccent: { color: "#B58B5B", fontStyle: "italic" },
  description: {
    marginTop: 12, fontSize: 14, lineHeight: 22,
    color: "#77776F", maxWidth: 300,
  },
  searchBox: {
    height: 54, borderRadius: 14, backgroundColor: "#FFFFFF",
    borderWidth: 1, borderColor: "#ECEAE3", flexDirection: "row",
    alignItems: "center", paddingHorizontal: 16,
  },
  searchIcon: { fontSize: 25, color: "#8B8B80", marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: "#253D32" },
  clearSearch: { fontSize: 17, color: "#888", padding: 5 },
  travelTypeContainer: {
    flexDirection: "row", backgroundColor: "#ECECE5",
    padding: 4, borderRadius: 13, marginTop: 19,
  },
  travelTypeButton: {
    flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: 10,
  },
  travelTypeActive: { backgroundColor: "#304B3B" },
  travelTypeText: { color: "#77776F", fontSize: 13, fontWeight: "600" },
  travelTypeTextActive: { color: "#FFFFFF" },
  sectionHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-end", marginTop: 32, marginBottom: 15,
  },
  sectionEyebrow: {
    fontSize: 9, fontWeight: "700", letterSpacing: 1.8,
    color: "#A18B6C", marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 23, fontWeight: "700", letterSpacing: -0.7, color: "#253D32",
  },
  smallArrow: { fontSize: 11, color: "#99968E", marginBottom: 4 },
  featuredCard: { height: 220, borderRadius: 19, overflow: "hidden" },
  featuredImage: { flex: 1, justifyContent: "space-between", padding: 18 },
  featuredImageRadius: { borderRadius: 19 },
  featuredOverlay: { flex: 1, justifyContent: "space-between" },
  featuredTag: {
    alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.88)",
    paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20,
  },
  featuredTagText: {
    color: "#304B3B", fontSize: 9, fontWeight: "800", letterSpacing: 1,
  },
  featuredLocation: {
    color: "#FFFFFF", fontSize: 9, fontWeight: "700",
    letterSpacing: 2, marginBottom: 7,
  },
  featuredTitle: {
    color: "#FFFFFF", fontSize: 27, fontWeight: "800", letterSpacing: -0.8,
  },
  featuredSubtitle: { color: "#F0F0EA", fontSize: 12, marginTop: 6 },
  categoryList: { gap: 9, paddingBottom: 3 },
  categoryButton: {
    paddingHorizontal: 17, paddingVertical: 10, borderRadius: 22,
    borderWidth: 1, borderColor: "#E4E2DA", backgroundColor: "#FFFFFF",
  },
  categoryActive: { backgroundColor: "#304B3B", borderColor: "#304B3B" },
  categoryText: { fontSize: 12, color: "#77776F", fontWeight: "600" },
  categoryTextActive: { color: "#FFFFFF" },
  destinationGrid: {
    flexDirection: "row", flexWrap: "wrap",
    justifyContent: "space-between", marginTop: 17,
  },
  destinationCard: { width: "48.2%", marginBottom: 21 },
  destinationImage: {
    height: 180, justifyContent: "space-between", padding: 10,
  },
  destinationImageRadius: { borderRadius: 15 },
  destinationTag: {
    alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5,
  },
  destinationTagText: {
    fontSize: 8, fontWeight: "800", letterSpacing: 1, color: "#304B3B",
  },
  favoriteButton: {
    width: 34, height: 34, borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignSelf: "flex-end", alignItems: "center", justifyContent: "center",
  },
  favoriteIcon: { fontSize: 22, color: "#304B3B" },
  favoriteActive: { color: "#C94C4C" },
  destinationInfo: { paddingTop: 10 },
  destinationName: { fontSize: 16, fontWeight: "700", color: "#253D32" },
  destinationCountry: { fontSize: 11, color: "#85847B", marginTop: 4 },
  emptyState: { alignItems: "center", paddingVertical: 35 },
  emptyEmoji: { fontSize: 35 },
  emptyTitle: {
    fontSize: 17, fontWeight: "700", color: "#253D32", marginTop: 10,
  },
  emptyDescription: { color: "#85847B", fontSize: 12, marginTop: 5 },
  bottomMessage: {
    backgroundColor: "#E9EAE1", borderRadius: 16,
    padding: 20, marginTop: 10,
  },
  bottomMessageTitle: { fontSize: 17, fontWeight: "700", color: "#304B3B" },
  bottomMessageText: {
    fontSize: 12, color: "#77776F", marginTop: 7, lineHeight: 19,
  },
});
