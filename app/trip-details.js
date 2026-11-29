
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { scheduleTripNotifications } from "../utils/tripNotifications";

const STORAGE_KEY = "@wanderly/trips";

const COLORS = {
  background: "#F7F7F2",
  card: "#FFFFFF",
  primary: "#304B3B",
  primaryLight: "#E9EAE1",
  text: "#25352C",
  muted: "#7B847D",
  border: "#E4E7DE",
  accent: "#D7A977",
  danger: "#C65C5C",
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseLocalDate = (value) => {
  if (!value) return null;

  const dateString = String(value).split("T")[0];
  const parts = dateString.split("-");

  if (parts.length !== 3) return null;

  const date = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );

  if (Number.isNaN(date.getTime())) return null;
  return date;
};

const formatDate = (date) =>
  date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDay = (date) =>
  date.toLocaleDateString("en-IN", { weekday: "short" });

const formatShortDate = (date) =>
  date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

const createDays = (start, end) => {
  const startDate = parseLocalDate(start);
  const endDate = parseLocalDate(end);

  if (!startDate || !endDate || endDate < startDate) return [];

  const days = [];
  const current = new Date(startDate);

  while (current <= endDate && days.length < 120) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
};

export default function TripDetailsScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const days = useMemo(
    () => createDays(trip?.startDate, trip?.endDate),
    [trip?.startDate, trip?.endDate]
  );

  const selectedDate = days[selectedDay];
  const selectedDateKey = selectedDate ? getDateKey(selectedDate) : null;

  useEffect(() => {
    loadTrip();
  }, [tripId]);

  const loadTrip = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const trips = stored ? JSON.parse(stored) : [];

      const foundTrip = trips.find(
        (item) => String(item.id) === String(tripId)
      );

      setTrip(foundTrip || null);
    } catch (error) {
      console.error("Error loading trip:", error);
      Alert.alert("Error", "Unable to load this trip.");
    } finally {
      setLoading(false);
    }
  };

  const saveTrip = async (updatedTrip) => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const trips = stored ? JSON.parse(stored) : [];

      // Reschedule trip and activity reminders.
      const scheduledTrip = await scheduleTripNotifications(updatedTrip);

      const updatedTrips = trips.map((item) =>
        String(item.id) === String(scheduledTrip.id)
          ? scheduledTrip
          : item
      );

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedTrips)
      );

      setTrip(scheduledTrip);
      return true;
    } catch (error) {
      console.error("Error saving itinerary:", error);
      Alert.alert("Error", "Your itinerary could not be saved.");
      return false;
    }
  };

  const resetForm = () => {
    setTitle("");
    setLocation("");
    setTime("");
    setNotes("");
    setEditingActivity(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (activity) => {
    setEditingActivity(activity);
    setTitle(activity.title || "");
    setLocation(activity.location || "");
    setTime(activity.time || "");
    setNotes(activity.notes || "");
    setModalVisible(true);
  };

  const handleSaveActivity = async () => {
    if (!title.trim()) {
      Alert.alert("Activity name required", "Enter a name for your activity.");
      return;
    }

    if (!selectedDateKey) return;

    const activity = {
      id: editingActivity?.id || `${Date.now()}`,
      date: editingActivity?.date || selectedDateKey,
      title: title.trim(),
      location: location.trim(),
      time: time.trim(),
    notes: notes.trim(),
    };

    let activities = trip?.activities || [];

    if (editingActivity) {
      activities = activities.map((item) =>
        String(item.id) === String(editingActivity.id) ? activity : item
      );
    } else {
      activities = [...activities, activity];
    }

    const updatedTrip = { ...trip, activities };

    const success = await saveTrip(updatedTrip);

    if (success) {
      setModalVisible(false);
      resetForm();
    }
  };

  const handleDeleteActivity = (activity) => {
    Alert.alert(
      "Delete activity",
      `Remove "${activity.title}" from your itinerary?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const activities = (trip?.activities || []).filter(
              (item) => String(item.id) !== String(activity.id)
            );

            await saveTrip({ ...trip, activities });
          },
        },
      ]
    );
  };

  const activitiesForSelectedDay = useMemo(() => {
    if (!selectedDateKey) return [];

    return (trip?.activities || [])
      .filter((activity) => activity.date === selectedDateKey)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  }, [trip?.activities, selectedDateKey]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your itinerary...</Text>
      </SafeAreaView>
    );
  }

  if (!trip) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Ionicons name="map-outline" size={50} color={COLORS.muted} />
        <Text style={styles.emptyTitle}>Trip not found</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.primaryButtonText}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Your itinerary</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {trip.destination}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.tripBanner}>
          <View style={styles.tripBannerIcon}>
            <Ionicons name="airplane" size={25} color={COLORS.primary} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.tripDestination}>{trip.destination}</Text>
            <Text style={styles.tripDateText}>
              {formatDate(parseLocalDate(trip.startDate))} –{" "}
              {formatDate(parseLocalDate(trip.endDate))}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your travel days</Text>
          <Text style={styles.dayCount}>
            {days.length} {days.length === 1 ? "day" : "days"}
          </Text>
        </View>

        {days.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daysContainer}
          >
            {days.map((day, index) => {
              const active = selectedDay === index;
              const dayKey = getDateKey(day);
              const count = (trip.activities || []).filter(
                (activity) => activity.date === dayKey
              ).length;

              return (
                <TouchableOpacity
                  key={dayKey}
                  style={[styles.dayCard, active && styles.activeDayCard]}
                  onPress={() => setSelectedDay(index)}
                >
                  <Text style={[styles.dayNumber, active && styles.activeText]}>
                    Day {index + 1}
                  </Text>
                  <Text style={[styles.dayWeek, active && styles.activeText]}>
                    {formatDay(day)}
                  </Text>
                  <Text style={[styles.dayDate, active && styles.activeText]}>
                    {formatShortDate(day)}
                  </Text>

                  <View
                    style={[
                      styles.dayActivityCount,
                      active && styles.activeDayActivityCount,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayActivityCountText,
                        active && styles.activeText,
                      ]}
                    >
                      {count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : (
          <View style={styles.emptyDays}>
            <Text style={styles.emptyDaysText}>
              No valid travel dates found for this trip.
            </Text>
          </View>
        )}

        {selectedDate && (
          <View style={styles.timelineSection}>
            <View style={styles.timelineHeader}>
              <View>
                <Text style={styles.timelineHeading}>
                  Day {selectedDay + 1}
                </Text>
                <Text style={styles.timelineDate}>
                  {formatDate(selectedDate)}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.addButton}
                onPress={openAddModal}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Add activity</Text>
              </TouchableOpacity>
            </View>

            {activitiesForSelectedDay.length === 0 ? (
              <View style={styles.emptyActivities}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="calendar-outline"
                    size={30}
                    color={COLORS.primary}
                  />
                </View>

                <Text style={styles.emptyTitle}>Nothing planned yet</Text>
                <Text style={styles.emptySubtitle}>
                  Add activities to make this day memorable.
                </Text>

                <TouchableOpacity
                  style={styles.emptyAddButton}
                  onPress={openAddModal}
                >
                  <Ionicons name="add" size={19} color={COLORS.primary} />
                  <Text style={styles.emptyAddText}>Plan your day</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.timeline}>
                {activitiesForSelectedDay.map((activity, index) => (
                  <View key={activity.id} style={styles.activityRow}>
                    <View style={styles.timelineRail}>
                      <View style={styles.timelineDot} />
                      {index !== activitiesForSelectedDay.length - 1 && (
                        <View style={styles.timelineLine} />
                      )}
                    </View>

                    <View style={styles.activityCard}>
                      <View style={styles.activityTop}>
                        <View style={styles.activityTimeContainer}>
                          <Ionicons
                            name="time-outline"
                            size={16}
                            color={COLORS.primary}
                          />
                          <Text style={styles.activityTime}>
                            {activity.time || "Time not set"}
                          </Text>
                        </View>

                        <View style={styles.activityActions}>
                          <TouchableOpacity
                            onPress={() => openEditModal(activity)}
                            style={styles.actionIcon}
                          >
                            <Ionicons
                              name="create-outline"
                              size={19}
                              color={COLORS.primary}
                            />
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => handleDeleteActivity(activity)}
                            style={styles.actionIcon}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={19}
                              color={COLORS.danger}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>

                      <Text style={styles.activityTitle}>
                        {activity.title}
                      </Text>

                      {!!activity.location && (
                        <View style={styles.activityDetail}>
                          <Ionicons
                            name="location-outline"
                            size={16}
                            color={COLORS.muted}
                          />
                          <Text style={styles.activityLocation}>
                            {activity.location}
                          </Text>
                        </View>
                      )}

                      {!!activity.notes && (
                        <Text style={styles.activityNotes}>
                          {activity.notes}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingActivity ? "Edit activity" : "Add activity"}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {selectedDate ? formatDate(selectedDate) : ""}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={23} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.inputLabel}>Activity name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Visit the Eiffel Tower"
                placeholderTextColor="#A0A8A0"
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.inputLabel}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="Where are you going?"
                placeholderTextColor="#A0A8A0"
                value={location}
                onChangeText={setLocation}
              />

              <Text style={styles.inputLabel}>Time</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 10:30 AM"
                placeholderTextColor="#A0A8A0"
                value={time}
                onChangeText={setTime}
              />

              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="Add any details, reminders or tips..."
                placeholderTextColor="#A0A8A0"
                multiline
                value={notes}
                onChangeText={setNotes}
              />

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveActivity}
              >
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {editingActivity ? "Save changes" : "Add to itinerary"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  loadingText: {
    color: COLORS.muted,
    marginTop: 12,
    fontSize: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 3,
  },
  tripBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 17,
    gap: 14,
  },
  tripBannerIcon: {
    height: 48,
    width: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  tripDestination: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.primary,
  },
  tripDateText: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 5,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 27,
    marginHorizontal: 20,
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },
  dayCount: {
    fontSize: 12,
    color: COLORS.muted,
  },
  daysContainer: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 10,
  },
  dayCard: {
    width: 92,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeDayCard: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayNumber: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  dayWeek: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 8,
  },
  dayDate: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 3,
  },
  activeText: {
    color: "#FFFFFF",
  },
  dayActivityCount: {
    marginTop: 10,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 20,
    minWidth: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  activeDayActivityCount: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  dayActivityCountText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  emptyDays: {
    paddingHorizontal: 20,
  },
  emptyDaysText: {
    color: COLORS.muted,
  },
  timelineSection: {
    marginHorizontal: 20,
    marginTop: 27,
  },
  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  timelineHeading: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
  },
  timelineDate: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 14,
    gap: 5,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyActivities: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyAddButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 16,
    marginTop: 18,
    gap: 6,
  },
  emptyAddText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  timeline: {
    marginTop: 4,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  timelineRail: {
    width: 26,
    alignItems: "center",
  },
  timelineDot: {
    height: 12,
    width: 12,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
    marginTop: 20,
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginTop: 4,
  },
  activityCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  activityTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activityTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activityTime: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  activityActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 12,
  },
  activityDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  activityLocation: {
    fontSize: 13,
    color: COLORS.muted,
    flex: 1,
  },
  activityNotes: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    marginTop: 12,
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 12,
  },
  bottomSpace: {
    height: 40,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 35,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    paddingVertical: 13,
    fontSize: 14,
    color: COLORS.text,
  },
  notesInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  saveButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 16,
    marginTop: 25,
    gap: 8,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 22,
    marginTop: 20,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
