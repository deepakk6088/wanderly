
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
import {
  destinations,
  categories,
} from "../../constants/destinations";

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
  const [isDragging, setIsDragging] = useState(false);

  const sliderRef = useRef(null);

  // The slider now includes ALL 50 destinations for the selected type.
  const sliderDestinations = useMemo(
    () =>
      destinations.filter(
        (destination) => destination.type === travelType
      ),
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

  // Reset the slider when National / International changes.
  useEffect(() => {
    setActiveSlide(0);
    setIsDragging(false);

    sliderRef.current?.scrollTo({
      x: 0,
      animated: false,
    });
  }, [travelType]);

  // Automatically move through all destinations, not just featured ones.
  useEffect(() => {
    if (sliderDestinations.length <= 1 || isDragging) return;

    const interval = setInterval(() => {
      setActiveSlide((current) => {
        const next = (current + 1) % sliderDestinations.length;

        sliderRef.current?.scrollTo({
          x: next * sliderWidth,
          animated: true,
        });

        return next;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [sliderDestinations.length, sliderWidth, isDragging]);

  const handleSlideChange = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / sliderWidth);

    if (index >= 0 && index < sliderDestinations.length) {
      setActiveSlide(index);
    }

    setIsDragging(false);
  };

  const goToSlide = (index) => {
    setActiveSlide(index);
    sliderRef.current?.scrollTo({
      x: index * sliderWidth,
      animated: true,
    });
  };

  const progress =
    sliderDestinations.length > 0
      ? ((activeSlide + 1) / sliderDestinations.length) * 100
      : 0;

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
            <Text style={styles.headerSubtitle}>
              YOUR NEXT JOURNEY STARTS HERE
            </Text>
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

        {/* National / International selector */}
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
                {type === "National" ? "" : ""}
                {type}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Dynamic destination slider */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>EXPLORE SOMEWHERE NEW</Text>
            <Text style={styles.sectionTitle}>Discover destinations</Text>
          </View>

          <Text style={styles.slideCounter}>
            {String(
              sliderDestinations.length ? activeSlide + 1 : 0
            ).padStart(2, "0")}{" "}
            / {String(sliderDestinations.length).padStart(2, "0")}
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
          onScrollBeginDrag={() => setIsDragging(true)}
          onMomentumScrollEnd={handleSlideChange}
          style={styles.slider}
        >
          {sliderDestinations.map((destination) => (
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
                      <Text style={styles.discoverText}>
                        Explore destination
                      </Text>
                      <Text style={styles.discoverArrow}>→</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </Pressable>
          ))}
        </ScrollView>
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
                  ? ""
                  : category === "Beaches"
                  ? ""
                  : category === "Nature"
                  ? ""
                  : category === "Culture"
                  ? ""
                  : category === "Adventure"
                  ? ""
                  : ""}
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Destination list */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>DISCOVER SOMETHING NEW</Text>
            <Text style={styles.sectionTitle}>Popular destinations</Text>
          </View>

          <Text style={styles.resultCount}>
            {filteredDestinations.length} places
          </Text>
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
                  <Text
                    style={styles.destinationName}
                    numberOfLines={1}
                  >
                    {destination.name}
                  </Text>

                  <Text
                    style={styles.destinationCountry}
                    numberOfLines={1}
                  >
                    {destination.country}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Empty state */}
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
  resultCount: {
    fontSize: 11,
    color: "#89877E",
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
  sliderProgressContainer: {
    marginTop: 13,
  },
  sliderProgressTrack: {
    height: 4,
    backgroundColor: "#E3E2DA",
    borderRadius: 5,
    overflow: "hidden",
  },
  sliderProgressFill: {
    height: 4,
    backgroundColor: "#304B3B",
    borderRadius: 5,
  },
  sliderProgressLabel: {
    textAlign: "center",
    fontSize: 10,
    color: "#99968E",
    marginTop: 8,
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
