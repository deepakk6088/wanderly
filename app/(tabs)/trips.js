import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  scheduleTripNotifications,
  cancelTripNotifications,
} from "../../utils/tripNotifications";

const STORAGE_KEY = "@wanderly/trips";

const emptyForm = {
  destination: "",
  startDate: "",
  endDate: "",
  travellers: "1",
};

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function formatDate(value) {
  if (!validDate(value)) return value;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getTripStatus(trip) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(`${trip.endDate}T00:00:00`);
  const start = new Date(`${trip.startDate}T00:00:00`);

  if (end < today) return "Completed";
  if (start <= today && end >= today) return "Ongoing";
  return "Upcoming";
}

export default function TripsScreen() {
  const router = useRouter();

  const [trips, setTrips] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [activeFilter, setActiveFilter] = useState("All");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const saveLock = useRef(false);
  const deleteLock = useRef(false);

  useEffect(() => {
    const loadTrips = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setTrips(parsed);
        }
      } catch (error) {
        console.error("Could not load trips:", error);
        Alert.alert(
          "Unable to load trips",
          "Your trips could not be loaded. Please restart the app and try again."
        );
      } finally {
        setLoaded(true);
      }
    };

    loadTrips();
  }, []);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openCreateForm = () => {
    if (saving) return;
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (trip) => {
    if (saving) return;
    setEditingId(trip.id);
    setForm({
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      travellers: String(trip.travellers),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const saveTrip = async () => {
    if (saveLock.current) return;
    saveLock.current = true;
    setSaving(true);

    try {
      const destination = form.destination.trim();
      const startDate = form.startDate.trim();
      const endDate = form.endDate.trim();
      const travellers = Number(form.travellers);

      if (!destination || !startDate || !endDate || !form.travellers.trim()) {
        Alert.alert("Missing details", "Please fill in all trip details.");
        return;
      }

      if (!validDate(startDate) || !validDate(endDate)) {
        Alert.alert("Invalid dates", "Use YYYY-MM-DD format.");
        return;
      }

      if (endDate < startDate) {
        Alert.alert(
          "Invalid date range",
          "The end date must be on or after the start date."
        );
        return;
      }

      if (!Number.isInteger(travellers) || travellers < 1 || travellers > 30) {
        Alert.alert("Invalid travellers", "Enter a number between 1 and 30.");
        return;
      }

      let tripToSave;

      if (editingId) {
        const existingTrip = trips.find(
          (trip) => String(trip.id) === String(editingId)
        );

        if (!existingTrip) {
          Alert.alert("Error", "The trip could not be found.");
          return;
        }

        tripToSave = {
          ...existingTrip,
          destination,
          startDate,
          endDate,
          travellers,
        };
      } else {
        tripToSave = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          destination,
          startDate,
          endDate,
          travellers,
          createdAt: new Date().toISOString(),
          activities: [],
        };
      }

      let scheduledTrip;

      try {
        scheduledTrip = await scheduleTripNotifications(tripToSave);
      } catch (notificationError) {
        console.warn("Notification scheduling failed:", notificationError);
        scheduledTrip = {
          ...tripToSave,
          notificationIds: [],
          activities: (tripToSave.activities || []).map((activity) => ({
            ...activity,
            notificationIds: [],
          })),
        };
      }

      const updatedTrips = editingId
        ? trips.map((trip) =>
            String(trip.id) === String(editingId)
              ? scheduledTrip
              : trip
          )
        : [scheduledTrip, ...trips];

      // Save directly before updating the UI.
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTrips));
      setTrips(updatedTrips);

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      Alert.alert(
        "Trip saved",
        editingId
          ? "Your trip details have been updated."
          : "Your new adventure has been created."
      );
    } catch (error) {
      console.error("Trip save error:", error);
      Alert.alert(
        "Save failed",
        "Your trip could not be saved. Please try again."
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  const deleteTrip = (id) => {
    if (deleteLock.current || saving) return;

    Alert.alert("Delete trip?", "This trip will be removed from your list.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (deleteLock.current) return;
          deleteLock.current = true;
          setDeletingId(id);

          try {
            const tripToDelete = trips.find(
              (trip) => String(trip.id) === String(id)
            );

            try {
              await cancelTripNotifications(tripToDelete);
            } catch (notificationError) {
              console.warn(
                "Could not cancel trip notifications:",
                notificationError
              );
            }

            const updatedTrips = trips.filter(
              (trip) => String(trip.id) !== String(id)
            );

            await AsyncStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(updatedTrips)
            );

            setTrips(updatedTrips);
            Alert.alert("Trip deleted", "Your trip has been removed.");
          } catch (error) {
            console.error("Trip deletion error:", error);
            Alert.alert(
              "Delete failed",
              "The trip could not be deleted. Please try again."
            );
          } finally {
            deleteLock.current = false;
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  const filters = ["All", "Upcoming", "Ongoing", "Completed"];

  const filteredTrips = trips.filter(
    (trip) => activeFilter === "All" || getTripStatus(trip) === activeFilter
  );

  const upcomingCount = trips.filter(
    (trip) => getTripStatus(trip) === "Upcoming"
  ).length;

  const completedCount = trips.filter(
    (trip) => getTripStatus(trip) === "Completed"
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>wanderly.</Text>
              <Text style={styles.headerSubtitle}>
                YOUR JOURNEY, YOUR STORY
              </Text>
            </View>
            <View style={styles.headerIcon}>
              <Ionicons name="airplane-outline" size={23} color="#304B3B" />
            </View>
          </View>

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>TRAVEL YOUR WAY</Text>
            <Text style={styles.heading}>
              Your journeys{"\n"}
              <Text style={styles.headingAccent}>start here.</Text>
            </Text>
            <Text style={styles.description}>
              Plan your next escape and keep every adventure organised in one place.
            </Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{trips.length}</Text>
              <Text style={styles.statLabel}>TOTAL TRIPS</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{upcomingCount}</Text>
              <Text style={styles.statLabel}>UPCOMING</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{completedCount}</Text>
              <Text style={styles.statLabel}>COMPLETED</Text>
            </View>
          </View>

          <Pressable
            style={[styles.createButton, saving && styles.disabledButton]}
            onPress={openCreateForm}
            disabled={saving}
          >
            <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create a new trip</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </Pressable>

          {showForm && (
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <View>
                  <Text style={styles.formEyebrow}>
                    {editingId ? "UPDATE YOUR PLANS" : "LET'S GET PLANNING"}
                  </Text>
                  <Text style={styles.formTitle}>
                    {editingId ? "Edit trip" : "New adventure"}
                  </Text>
                </View>
                <Pressable
                  onPress={closeForm}
                  style={styles.closeButton}
                  disabled={saving}
                >
                  <Ionicons name="close" size={21} color="#304B3B" />
                </Pressable>
              </View>

              <Text style={styles.inputLabel}>DESTINATION</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Manali, Goa, Bali..."
                placeholderTextColor="#A6A399"
                value={form.destination}
                onChangeText={(value) => updateField("destination", value)}
                editable={!saving}
              />

              <Text style={styles.inputLabel}>START DATE</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#A6A399"
                value={form.startDate}
                onChangeText={(value) => updateField("startDate", value)}
                autoCapitalize="none"
                editable={!saving}
              />

              <Text style={styles.inputLabel}>END DATE</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#A6A399"
                value={form.endDate}
                onChangeText={(value) => updateField("endDate", value)}
                autoCapitalize="none"
                editable={!saving}
              />

              <Text style={styles.inputLabel}>NUMBER OF TRAVELLERS</Text>
              <View style={styles.travellerRow}>
                <Pressable
                  style={[styles.stepButton, saving && styles.disabledButton]}
                  disabled={saving}
                  onPress={() =>
                    updateField(
                      "travellers",
                      String(Math.max(1, Number(form.travellers || 1) - 1))
                    )
                  }
                >
                  <Ionicons name="remove" size={19} color="#304B3B" />
                </Pressable>

                <Text style={styles.travellerNumber}>
                  {form.travellers || "1"}
                </Text>

                <Pressable
                  style={[styles.stepButton, saving && styles.disabledButton]}
                  disabled={saving}
                  onPress={() =>
                    updateField(
                      "travellers",
                      String(Math.min(30, Number(form.travellers || 1) + 1))
                    )
                  }
                >
                  <Ionicons name="add" size={19} color="#304B3B" />
                </Pressable>
              </View>

              <Text style={styles.dateHint}>
                Enter dates in year-month-day format, for example 2026-12-15.
              </Text>

              <Pressable
                style={[styles.saveButton, saving && styles.disabledButton]}
                onPress={saveTrip}
                disabled={saving}
              >
                {saving ? (
                  <View style={styles.savingRow}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Saving trip...</Text>
                  </View>
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId ? "Save changes" : "Create trip"}
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>YOUR TRAVEL PLANS</Text>
              <Text style={styles.sectionTitle}>My trips</Text>
            </View>
            <Text style={styles.tripCount}>{trips.length} SAVED</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
          >
            {filters.map((filter) => (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterButton,
                  activeFilter === filter && styles.filterActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === filter && styles.filterTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {!loaded ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#304B3B" />
              <Text style={styles.loadingText}>Loading your trips...</Text>
            </View>
          ) : filteredTrips.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="map-outline" size={34} color="#304B3B" />
              </View>
              <Text style={styles.emptyTitle}>
                {trips.length === 0
                  ? "Your next adventure awaits"
                  : "No trips in this category"}
              </Text>
              <Text style={styles.emptyDescription}>
                {trips.length === 0
                  ? "Create your first trip and start turning travel ideas into plans."
                  : "Try another filter to see your other trips."}
              </Text>
              {trips.length === 0 && (
                <Pressable
                  style={styles.emptyCreateButton}
                  onPress={openCreateForm}
                >
                  <Text style={styles.emptyCreateText}>Plan my first trip</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={styles.tripList}>
              {filteredTrips.map((trip) => {
                const status = getTripStatus(trip);
                const isDeleting = String(deletingId) === String(trip.id);

                return (
                  <View key={trip.id} style={styles.tripCard}>
                    <View style={styles.tripCardTop}>
                      <View style={styles.tripIcon}>
                        <Ionicons name="location" size={20} color="#304B3B" />
                      </View>
                      <View style={styles.tripHeading}>
                        <Text style={styles.tripDestination}>
                          {trip.destination}
                        </Text>
                        <Text style={styles.tripDates}>
                          {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          status === "Completed" && styles.completedBadge,
                          status === "Ongoing" && styles.ongoingBadge,
                        ]}
                      >
                        <Text style={styles.statusText}>{status}</Text>
                      </View>
                    </View>

                    <Pressable
                      style={styles.viewTripButton}
                      onPress={() =>
                        router.push({
                          pathname: "/trip-details",
                          params: { tripId: trip.id },
                        })
                      }
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={17}
                        color="#304B3B"
                      />
                      <Text style={styles.viewTripButtonText}>
                        Plan itinerary
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color="#304B3B"
                      />
                    </Pressable>

                    <View style={styles.tripDivider} />

                    <View style={styles.tripFooter}>
                      <View style={styles.travellerInfo}>
                        <Ionicons
                          name="people-outline"
                          size={17}
                          color="#85847B"
                        />
                        <Text style={styles.travellerInfoText}>
                          {trip.travellers}{" "}
                          {trip.travellers === 1 ? "traveller" : "travellers"}
                        </Text>
                      </View>

                      <View style={styles.actions}>
                        <Pressable
                          style={styles.actionButton}
                          onPress={() => openEditForm(trip)}
                          disabled={saving || !!deletingId}
                        >
                          <Ionicons
                            name="create-outline"
                            size={19}
                            color="#304B3B"
                          />
                          <Text style={styles.actionText}>Edit</Text>
                        </Pressable>

                        <Pressable
                          style={styles.actionButton}
                          onPress={() => deleteTrip(trip.id)}
                          disabled={!!deletingId}
                        >
                          {isDeleting ? (
                            <ActivityIndicator size="small" color="#B65C53" />
                          ) : (
                            <>
                              <Ionicons
                                name="trash-outline"
                                size={18}
                                color="#B65C53"
                              />
                              <Text style={styles.deleteText}>Delete</Text>
                            </>
                          )}
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.bottomMessage}>
            <Ionicons name="compass-outline" size={22} color="#304B3B" />
            <View style={{ flex: 1 }}>
              <Text style={styles.bottomTitle}>
                Collect moments, not things.
              </Text>
              <Text style={styles.bottomText}>
                Every great journey begins with a plan.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F7F3" },
  container: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 35 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -1.5,
    color: "#253D32",
  },
  headerSubtitle: {
    fontSize: 9,
    letterSpacing: 1.8,
    color: "#89877E",
    marginTop: 3,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E6E9DF",
    alignItems: "center",
    justifyContent: "center",
  },
  intro: { marginTop: 34, marginBottom: 22 },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2.2,
    color: "#9A805C",
    marginBottom: 12,
  },
  heading: {
    fontSize: 39,
    lineHeight: 45,
    fontWeight: "700",
    letterSpacing: -1.7,
    color: "#253D32",
  },
  headingAccent: { color: "#B58B5B", fontStyle: "italic" },
  description: {
    marginTop: 11,
    fontSize: 14,
    lineHeight: 22,
    color: "#77776F",
    maxWidth: 310,
  },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  statCard: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ECEAE3",
  },
  statNumber: { fontSize: 25, fontWeight: "800", color: "#304B3B" },
  statLabel: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#99968E",
    marginTop: 5,
  },
  createButton: {
    backgroundColor: "#304B3B",
    borderRadius: 14,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#ECEAE3",
  },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  formEyebrow: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: "#A18B6C",
  },
  formTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#253D32",
    marginTop: 5,
  },
  closeButton: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "#F0F0EA",
    alignItems: "center",
    justifyContent: "center",
  },
  inputLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.1,
    color: "#77776F",
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E8E6DE",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: "#253D32",
    backgroundColor: "#FBFAF7",
  },
  travellerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    alignSelf: "flex-start",
  },
  stepButton: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#E9EAE1",
    alignItems: "center",
    justifyContent: "center",
  },
  travellerNumber: {
    minWidth: 22,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
    color: "#304B3B",
  },
  dateHint: { fontSize: 10, color: "#99968E", marginTop: 12 },
  saveButton: {
    backgroundColor: "#304B3B",
    borderRadius: 11,
    alignItems: "center",
    paddingVertical: 15,
    marginTop: 20,
  },
  saveButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  savingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  disabledButton: { opacity: 0.6 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 34,
    marginBottom: 15,
  },
  sectionEyebrow: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.8,
    color: "#A18B6C",
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 23,
    fontWeight: "700",
    color: "#253D32",
    letterSpacing: -0.7,
  },
  tripCount: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#99968E",
    marginBottom: 5,
  },
  filterList: { gap: 9, paddingBottom: 3 },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E4E2DA",
    backgroundColor: "#FFFFFF",
  },
  filterActive: { backgroundColor: "#304B3B", borderColor: "#304B3B" },
  filterText: { fontSize: 11, fontWeight: "600", color: "#77776F" },
  filterTextActive: { color: "#FFFFFF" },
  loadingContainer: { alignItems: "center", paddingVertical: 35 },
  loadingText: { textAlign: "center", paddingVertical: 15, color: "#85847B" },
  emptyState: {
    alignItems: "center",
    paddingVertical: 38,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#E8EAE1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#253D32",
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 12,
    color: "#85847B",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
  emptyCreateButton: {
    backgroundColor: "#304B3B",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 11,
    marginTop: 19,
  },
  emptyCreateText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  tripList: { marginTop: 16, gap: 13 },
  tripCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ECEAE3",
  },
  tripCardTop: { flexDirection: "row", alignItems: "center", gap: 11 },
  tripIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E9EAE1",
    alignItems: "center",
    justifyContent: "center",
  },
  tripHeading: { flex: 1 },
  tripDestination: { fontSize: 16, fontWeight: "700", color: "#253D32" },
  tripDates: { fontSize: 10, color: "#85847B", marginTop: 5 },
  statusBadge: {
    backgroundColor: "#F3EBDD",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },
  completedBadge: { backgroundColor: "#E8EAE1" },
  ongoingBadge: { backgroundColor: "#E4EEE7" },
  statusText: { fontSize: 9, fontWeight: "700", color: "#536B52" },
  viewTripButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#E9EAE1",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginTop: 14,
  },
  viewTripButtonText: {
    flex: 1,
    color: "#304B3B",
    fontSize: 12,
    fontWeight: "700",
  },
  tripDivider: { height: 1, backgroundColor: "#ECEAE3", marginVertical: 14 },
  tripFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  travellerInfo: { flexDirection: "row", alignItems: "center", gap: 6 },
  travellerInfoText: { fontSize: 11, color: "#85847B" },
  actions: { flexDirection: "row", gap: 15 },
  actionButton: { flexDirection: "row", alignItems: "center", gap: 5 },
  actionText: { fontSize: 11, fontWeight: "600", color: "#304B3B" },
  deleteText: { fontSize: 11, fontWeight: "600", color: "#B65C53" },
  bottomMessage: {
    backgroundColor: "#E9EAE1",
    borderRadius: 15,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginTop: 27,
  },
  bottomTitle: { fontSize: 13, fontWeight: "700", color: "#304B3B" },
  bottomText: { fontSize: 11, color: "#77776F", marginTop: 5 },
});