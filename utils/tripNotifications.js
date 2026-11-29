import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission() {
  const existing = await Notifications.getPermissionsAsync();

  let status = existing.status;

  if (status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }

  if (status !== "granted") {
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("wanderly-reminders", {
      name: "Wanderly reminders",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
    });
  }

  return true;
}

export async function cancelTripNotifications(trip) {
  if (!trip) return;

  const ids = [
    ...(trip.notificationIds || []),
    ...(trip.activities || []).flatMap(
      (activity) => activity.notificationIds || []
    ),
  ];

  await Promise.all(
    ids.map((id) =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => {})
    )
  );
}

function parseLocalDate(value) {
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
}

function parseTime(value) {
  if (!value) return null;

  const text = String(value).trim().toUpperCase();

  // 10:30 AM / 2 PM
  const match = text.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);

  if (match) {
    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);

    if (hour < 1 || hour > 12 || minute > 59) return null;

    if (match[3] === "PM" && hour !== 12) hour += 12;
    if (match[3] === "AM" && hour === 12) hour = 0;

    return { hour, minute };
  }

  // 24-hour format: 14:30
  const match24 = text.match(/^(\d{1,2}):(\d{2})$/);

  if (match24) {
    const hour = Number(match24[1]);
    const minute = Number(match24[2]);

    if (hour > 23 || minute > 59) return null;

    return { hour, minute };
  }

  return null;
}

async function scheduleOne(title, body, date) {
  if (date <= new Date()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId:
        Platform.OS === "android" ? "wanderly-reminders" : undefined,
    },
  });
}

export async function scheduleTripNotifications(trip) {
  if (!trip) return trip;

  // Cancel previous reminders before rescheduling.
  await cancelTripNotifications(trip);

  const permissionGranted = await requestNotificationPermission();

  if (!permissionGranted) {
    return {
      ...trip,
      notificationIds: [],
      activities: (trip.activities || []).map((activity) => ({
        ...activity,
        notificationIds: [],
      })),
    };
  }

  const tripNotificationIds = [];

  // Trip reminder: 9 AM, one day before departure.
  const startDate = parseLocalDate(trip.startDate);

  if (startDate) {
    startDate.setDate(startDate.getDate() - 1);
    startDate.setHours(9, 0, 0, 0);

    const tripReminderId = await scheduleOne(
      "Your trip is coming up! ✈️",
      `Get ready for your adventure to ${trip.destination}.`,
      startDate
    );

    if (tripReminderId) {
      tripNotificationIds.push(tripReminderId);
    }
  }

  // Activity reminders: 30 minutes before activity time.
  const updatedActivities = [];

  for (const activity of trip.activities || []) {
    const activityNotificationIds = [];

    const activityDate = parseLocalDate(activity.date);
    const activityTime = parseTime(activity.time);

    if (activityDate && activityTime) {
      activityDate.setHours(
        activityTime.hour,
        activityTime.minute,
        0,
        0
      );

      activityDate.setMinutes(activityDate.getMinutes() - 30);

      const activityReminderId = await scheduleOne(
        "Upcoming activity ⏰",
        `${activity.title}${activity.location ? ` at ${activity.location}` : ""} starts in 30 minutes.`,
        activityDate
      );

      if (activityReminderId) {
        activityNotificationIds.push(activityReminderId);
      }
    }

    updatedActivities.push({
      ...activity,
      notificationIds: activityNotificationIds,
    });
  }

  return {
    ...trip,
    notificationIds: tripNotificationIds,
    activities: updatedActivities,
  };
}