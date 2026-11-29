# Wanderly 

**Wanderly** is a React Native travel planning application built with Expo. It helps users discover travel destinations, save places they want to visit, plan trips, organize day-by-day itineraries, and manage their travel plans in one place.

## Features

### Explore Destinations
- Explore national and international destinations.
- Browse destination categories.
- Search and discover destinations.
- View destination information.

### Saved Destinations
- Save favourite destinations.
- Remove saved destinations.
- Persistent storage for saved places.

### Trip Management
- Create, edit and delete trips.
- Specify destination, travel dates and number of travellers.
- View upcoming, ongoing and completed trips.
- Track trips through status-based filtering.

### Itinerary Planning
- Organize activities day by day.
- Add activities with titles, locations, times and notes.
- Edit and delete itinerary activities.
- View activities organized by travel dates.

### Profile & Media
- Manage profile information.
- Select a profile photo from the device gallery.
- Handle media access permissions.

### Notifications
- Schedule reminders for upcoming trips.
- Schedule reminders for planned itinerary activities.
- Manage notifications when trips or activities are updated or deleted.

### Asynchronous UX
- Loading indicators.
- Saving feedback.
- Duplicate-submission prevention.
- Confirmation dialogs for destructive actions.
- Responsive feedback during asynchronous operations.

### Data Persistence
- Persistent storage using AsyncStorage.
- Saved destinations, trips and itineraries remain available after reopening the application.

## Tech Stack

- **React Native** – Mobile application development
- **Expo** – Development platform and native APIs
- **Expo Router** – Navigation and routing
- **AsyncStorage** – Local data persistence
- **Expo Image Picker** – Profile image selection
- **Expo Notifications** – Local notifications
- **JavaScript** – Application logic

## Project Structure

```text
Wanderly/
├── app/
│   ├── (tabs)/
│   │   ├── explore.js
│   │   ├── trips.js
│   │   ├── saved.js
│   │   ├── profile.js
│   │   └── _layout.js
│   ├── trip-details.js
│   ├── _layout.js
│   └── index.js
├── components/
├── constants/
├── context/
├── utils/
├── assets/
├── app.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Expo Go or an appropriate development build
- Android Studio or Xcode (optional)

### Installation

1. Clone the repository.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

4. Scan the QR code using Expo Go or run the application on an available emulator.

## Assessment Criteria

| Criteria | Implementation |
|---|---|
| Mobile fundamentals and native UI | React Native components, state management, forms and interactions |
| Screens and navigation | Expo Router with multiple application screens |
| Data fetching and persistence | Destination data and AsyncStorage persistence |
| Asynchronous lifecycle and UX | Loading, saving, validation and operation feedback |
| Permissions and media handling | Image picker and media permissions |
| Notifications | Scheduled trip and itinerary activity reminders |

## Purpose

Wanderly was developed as a React Native mobile application project to demonstrate mobile UI development, navigation, state management, persistent storage, native device capabilities, asynchronous interactions and notification functionality.

## Author

**Deepak Kumar**

