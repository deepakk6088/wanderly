
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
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
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200",
    tag: "MOUNTAINS",
    description: "Discover snowy peaks and beautiful valleys.",
  },
  {
    name: "Goa",
    country: "India",
    type: "National",
    category: "Beaches",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200",
    tag: "BEACH ESCAPE",
    description: "Sunsets, beaches and unforgettable moments.",
  },
  {
    name: "Bali",
    country: "Indonesia",
    type: "International",
    category: "Beaches",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200",
    tag: "TROPICAL",
    description: "Experience tropical beauty and island life.",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    type: "International",
    category: "Mountains",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200",
    tag: "ADVENTURE",
    description: "Explore breathtaking mountain landscapes.",
  },
];

const categories = ["All", "Mountains", "Beaches"];

export default function ExploreScreen() {
  const router = useRouter();
  const { isSaved, toggleSaved } = useSavedDestinations();
  const { width } = useWindowDimensions();

  const sliderWidth = width - 44;
  const sliderHeight = 230;

  const [travelType, setTravelType] = useState("National");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);

  const sliderRef = useRef(null);

  const featuredDestinations = useMemo(
    () => destinations.filter((destination) => destination.type === travelType),
    [travelType]
  );

  const filteredDestinations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return destinations.filter((destination) => {
      const matchesType = destination.type === travelType;
      const matchesCategory =
        activeCategory === "All" ||
        destination.category === activeCategory;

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

  // Reset the slider when the travel type changes.
  useEffect(() => {
    setActiveSlide(0);
    sliderRef.current?.scrollTo({ x: 0, animated: false });
  }, [travelType]);

  // Automatically move to the next banner every 3.5 seconds.
  useEffect(() => {
    if (featuredDestinations.length <= 1) return;

    const interval = setInterval(() => {
      setActiveSlide((current) => {
        const next = (current + 1) % featuredDestinations.length;

        sliderRef.current?.scrollTo({
          x: next * sliderWidth,
          animated: true,
        });

        return next;
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [featuredDestinations.length, sliderWidth]);

  const handleSlideChange = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / sliderWidth);

    if (index >= 0 && index < featuredDestinations.length) {
      setActiveSlide(index);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>wanderly.</Text>
            <Text style={styles.headerSubtitle}>YOUR NEXT JOURNEY STARTS HERE</Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/(tabs)/profile")}
          >
            <Text style={styles.profileInitial}>D</Text>
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Where do you want to go?"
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

        {/* Travel type */}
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

        {/* Featured slider */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>HANDPICKED FOR YOU</Text>
            <Text style={styles.sectionTitle}>Trending escapes</Text>
          </View>

          <Text style={styles.slideCounter}>
            {String(activeSlide + 1).padStart(2, "0")} /{" "}
            {String(featuredDestinations.length).padStart(2, "0")}
          </Text>
        </View>

        <ScrollView
          ref={sliderRef}
          horizontal
          pagingEnabled
          decelerationRate="fast"
          snapToInterval={sliderWidth}
          snapToAlignment="start"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleSlideChange}
          style={styles.slider}
        >
          {featuredDestinations.map((destination) => (
            <Pressable
              key={destination.name}
              style={[styles.slide, { width: sliderWidth }]}
              onPress={() => openDestination(destination)}
            >
              <ImageBackground
                source={{ uri: destination.image }}
                style={[styles.slideImage, { height: sliderHeight }]}
                imageStyle={styles.slideImageRadius}
              >
                <View style={styles.slideOverlay}>
                  <View style={styles.slideTag}>
                    <Text style={styles.slideTagText}>
                      ✦ {destination.tag}
                    </Text>
                  </View>

                  <View>
                    <Text style={styles.slideLocation}>
                      {destination.country.toUpperCase()}
                    </Text>
                    <Text style={styles.slideTitle}>
                      {destination.name}.
                    </Text>
                    <Text style={styles.slideDescription}>
                      {destination.description}
                    </Text>

                    <View style={styles.discoverRow}>
                      <Text style={styles.discoverText}>Explore destination</Text>
                      <Text style={styles.discoverArrow}>→</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </Pressable>
          ))}
        </ScrollView>

        {/* Slider pagination */}
        <View style={styles.pagination}>
          {featuredDestinations.map((destination, index) => (
            <Pressable
              key={destination.name}
              onPress={() => {
                setActiveSlide(index);
                sliderRef.current?.scrollTo({
                  x: index * sliderWidth,
                  animated: true,
                });
              }}
              style={[
                styles.paginationDot,
                activeSlide === index && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>FIND YOUR VIBE</Text>
            <Text style={styles.sectionTitle}>Explore by mood</Text>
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
                {category === "Mountains"
                  ? "🏔  "
                  : category === "Beaches"
                  ? "🏖  "
                  : "✦  "}
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Destination cards */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>DISCOVER SOMETHING NEW</Text>
            <Text style={styles.sectionTitle}>Popular destinations</Text>
          </View>
        </View>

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
                    <Text
                      style={[
                        styles.favoriteIcon,
                        saved && styles.favoriteActive,
                      ]}
                    >
                      {saved ? "♥" : "♡"}
                    </Text>
                  </Pressable>
                </ImageBackground>

                <View style={styles.destinationInfo}>
                  <Text style={styles.destinationName}>
                    {destination.name}
                  </Text>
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

        {/* Footer */}
        <View style={styles.bottomMessage}>
          <Text style={styles.bottomMessageTitle}>
            Collect moments, not just miles.
          </Text>
          <Text style={styles.bottomMessageText}>
            Your next unforgettable journey is waiting.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F7F3",
  },
  container: {
    paddingHorizontal: 22,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    marginBottom: 22,
  },
  brand: {
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -1.5,
    color: "#253D32",
  },
  headerSubtitle: {
    fontSize: 8,
    letterSpacing: 1.5,
    color: "#89877E",
    marginTop: 3,
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#E6E9DF",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: {
    fontSize: 17,
    fontWeight: "700",
    color: "#344A3B",
  },
  searchBox: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECEAE3",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  searchIcon: {
    fontSize: 25,
    color: "#8B8B80",
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#253D32",
  },
  clearSearch: {
    fontSize: 17,
    color: "#888",
    padding: 5,
  },
  travelTypeContainer: {
    flexDirection: "row",
    backgroundColor: "#ECECE5",
    padding: 4,
    borderRadius: 13,
    marginTop: 17,
  },
  travelTypeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  travelTypeActive: {
    backgroundColor: "#304B3B",
  },
  travelTypeText: {
    color: "#77776F",
    fontSize: 13,
    fontWeight: "600",
  },
  travelTypeTextActive: {
    color: "#FFFFFF",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 29,
    marginBottom: 14,
  },
  sectionEyebrow: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.8,
    color: "#A18B6C",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.7,
    color: "#253D32",
  },
  slideCounter: {
    fontSize: 11,
    color: "#99968E",
    marginBottom: 4,
  },
  slider: {
    marginHorizontal: -22,
  },
  slide: {
    paddingHorizontal: 22,
  },
  slideImage: {
    justifyContent: "space-between",
    padding: 18,
    overflow: "hidden",
  },
  slideImageRadius: {
    borderRadius: 19,
  },
  slideOverlay: {
    flex: 1,
    justifyContent: "space-between",
  },
  slideTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },
  slideTagText: {
    color: "#304B3B",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  slideLocation: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  slideTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  slideDescription: {
    color: "#F0F0EA",
    fontSize: 12,
    marginTop: 5,
  },
  discoverRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  discoverText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  discoverArrow: {
    color: "#FFFFFF",
    fontSize: 17,
    marginLeft: 8,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 13,
    gap: 7,
  },
  paginationDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#D5D5CC",
  },
  paginationDotActive: {
    width: 23,
    backgroundColor: "#304B3B",
  },
  categoryList: {
    gap: 9,
    paddingBottom: 3,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E4E2DA",
    backgroundColor: "#FFFFFF",
  },
  categoryActive: {
    backgroundColor: "#304B3B",
    borderColor: "#304B3B",
  },
  categoryText: {
    fontSize: 12,
    color: "#77776F",
    fontWeight: "600",
  },
  categoryTextActive: {
    color: "#FFFFFF",
  },
  destinationGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 5,
  },
  destinationCard: {
    width: "48.2%",
    marginBottom: 21,
  },
  destinationImage: {
    height: 175,
    justifyContent: "space-between",
    padding: 10,
  },
  destinationImageRadius: {
    borderRadius: 15,
  },
  destinationTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  destinationTagText: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#304B3B",
  },
  favoriteButton: {
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignSelf: "flex-end",
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteIcon: {
    fontSize: 22,
    color: "#304B3B",
  },
  favoriteActive: {
    color: "#C94C4C",
  },
  destinationInfo: {
    paddingTop: 10,
  },
  destinationName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#253D32",
  },
  destinationCountry: {
    fontSize: 11,
    color: "#85847B",
    marginTop: 4,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
  },
  emptyEmoji: {
    fontSize: 35,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#253D32",
    marginTop: 10,
  },
  emptyDescription: {
    color: "#85847B",
    fontSize: 12,
    marginTop: 5,
  },
  bottomMessage: {
    backgroundColor: "#E9EAE1",
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
  },
  bottomMessageTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#304B3B",
  },
  bottomMessageText: {
    fontSize: 12,
    color: "#77776F",
    marginTop: 7,
    lineHeight: 19,
  },
});
